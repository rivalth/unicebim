import type { ApiErrorBody } from "@unicebim/shared";

import { ApiError, NetworkError } from "./errors";

export type TokenProvider = () => string | null | undefined | Promise<string | null | undefined>;

export type ApiClientOptions = {
  /** Base URL of the web app, e.g. `https://unicebim.app` (no trailing slash required). */
  baseUrl: string;
  /**
   * Returns the current Supabase access token. Called before every request so
   * a refreshed token is picked up automatically.
   */
  getAccessToken?: TokenProvider;
  /** Called whenever the API answers 401 — used by the mobile app to sign out. */
  onUnauthorized?: () => void | Promise<void>;
  /** Request timeout in ms (default 20s). */
  timeoutMs?: number;
  /** Extra headers merged into every request. */
  defaultHeaders?: Record<string, string>;
  /** Injectable fetch (tests / custom runtimes). */
  fetchImpl?: typeof fetch;
};

export type RequestOptions = {
  method?: "GET" | "POST" | "PATCH" | "PUT" | "DELETE";
  query?: Record<string, string | number | boolean | null | undefined>;
  body?: unknown;
  signal?: AbortSignal;
  /** Skip the Authorization header (public endpoints such as /api/health). */
  anonymous?: boolean;
};

function joinUrl(baseUrl: string, path: string): string {
  const base = baseUrl.replace(/\/+$/, "");
  const suffix = path.startsWith("/") ? path : `/${path}`;
  return `${base}${suffix}`;
}

function buildQuery(query: RequestOptions["query"]): string {
  if (!query) return "";
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value === undefined || value === null || value === "") continue;
    params.set(key, String(value));
  }
  const serialized = params.toString();
  return serialized ? `?${serialized}` : "";
}

async function parseErrorBody(response: Response): Promise<ApiErrorBody> {
  const requestId = response.headers.get("x-request-id") ?? "unknown";
  try {
    const parsed = (await response.json()) as Partial<ApiErrorBody>;
    return {
      message: parsed.message ?? `İstek başarısız (HTTP ${response.status}).`,
      code: parsed.code ?? "INTERNAL_ERROR",
      requestId: parsed.requestId ?? requestId,
      issues: parsed.issues,
    };
  } catch {
    return {
      message: `İstek başarısız (HTTP ${response.status}).`,
      code: "INTERNAL_ERROR",
      requestId,
    };
  }
}

/**
 * Thin fetch wrapper: bearer auth, JSON encode/decode, timeout, typed errors.
 *
 * The mobile app authenticates with `Authorization: Bearer <supabase access token>`;
 * the web API validates that token against Supabase, so no cookies are involved.
 */
export class HttpClient {
  private readonly options: ApiClientOptions;

  constructor(options: ApiClientOptions) {
    this.options = options;
  }

  get baseUrl(): string {
    return this.options.baseUrl;
  }

  async request<T>(path: string, options: RequestOptions = {}): Promise<T> {
    const { method = "GET", query, body, signal, anonymous = false } = options;
    const fetchImpl = this.options.fetchImpl ?? globalThis.fetch;
    const url = joinUrl(this.options.baseUrl, path) + buildQuery(query);

    const headers: Record<string, string> = {
      accept: "application/json",
      ...this.options.defaultHeaders,
    };

    if (body !== undefined) {
      headers["content-type"] = "application/json";
    }

    if (!anonymous && this.options.getAccessToken) {
      const token = await this.options.getAccessToken();
      if (token) {
        headers.authorization = `Bearer ${token}`;
      }
    }

    const controller = new AbortController();
    const timeoutMs = this.options.timeoutMs ?? 20_000;
    const timeout = setTimeout(() => controller.abort(), timeoutMs);

    const onExternalAbort = () => controller.abort();
    signal?.addEventListener("abort", onExternalAbort);

    let response: Response;
    try {
      response = await fetchImpl(url, {
        method,
        headers,
        body: body === undefined ? undefined : JSON.stringify(body),
        signal: controller.signal,
      });
    } catch (error) {
      if (controller.signal.aborted && !signal?.aborted) {
        throw new NetworkError("İstek zaman aşımına uğradı.", error);
      }
      throw new NetworkError(undefined, error);
    } finally {
      clearTimeout(timeout);
      signal?.removeEventListener("abort", onExternalAbort);
    }

    if (!response.ok) {
      const errorBody = await parseErrorBody(response);
      if (response.status === 401) {
        await this.options.onUnauthorized?.();
      }
      throw new ApiError(response.status, errorBody);
    }

    if (response.status === 204) {
      return undefined as T;
    }

    const text = await response.text();
    if (!text) {
      return undefined as T;
    }

    try {
      return JSON.parse(text) as T;
    } catch (error) {
      throw new NetworkError("Sunucudan geçersiz yanıt alındı.", error);
    }
  }

  get<T>(path: string, options: Omit<RequestOptions, "method" | "body"> = {}): Promise<T> {
    return this.request<T>(path, { ...options, method: "GET" });
  }

  post<T>(path: string, body?: unknown, options: Omit<RequestOptions, "method"> = {}): Promise<T> {
    return this.request<T>(path, { ...options, method: "POST", body });
  }

  patch<T>(path: string, body?: unknown, options: Omit<RequestOptions, "method"> = {}): Promise<T> {
    return this.request<T>(path, { ...options, method: "PATCH", body });
  }

  delete<T>(path: string, options: Omit<RequestOptions, "method"> = {}): Promise<T> {
    return this.request<T>(path, { ...options, method: "DELETE" });
  }
}
