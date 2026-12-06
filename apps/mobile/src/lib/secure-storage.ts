import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

/**
 * SecureStore rejects values larger than 2048 bytes, and a Supabase session
 * (access + refresh token) regularly exceeds that. So values are split into
 * chunks; an index entry records how many chunks a key currently has.
 */
const CHUNK_SIZE = 1800;

function chunkKey(key: string, index: number): string {
  return `${key}__chunk_${index}`;
}

function countKey(key: string): string {
  return `${key}__chunks`;
}

async function clearChunks(key: string): Promise<void> {
  const rawCount = await SecureStore.getItemAsync(countKey(key));
  const count = rawCount ? Number(rawCount) : 0;
  if (!Number.isFinite(count) || count <= 0) return;

  await Promise.all(
    Array.from({ length: count }, (_, index) => SecureStore.deleteItemAsync(chunkKey(key, index))),
  );
  await SecureStore.deleteItemAsync(countKey(key));
}

/**
 * Storage adapter for `supabase-js`.
 *
 * Native → encrypted SecureStore (chunked). Web (Expo web) → localStorage,
 * because SecureStore has no web implementation.
 */
export const secureStorage = {
  async getItem(key: string): Promise<string | null> {
    if (Platform.OS === "web") {
      return globalThis.localStorage?.getItem(key) ?? null;
    }

    const rawCount = await SecureStore.getItemAsync(countKey(key));
    if (!rawCount) return null;

    const count = Number(rawCount);
    if (!Number.isFinite(count) || count <= 0) return null;

    const parts = await Promise.all(
      Array.from({ length: count }, (_, index) => SecureStore.getItemAsync(chunkKey(key, index))),
    );

    if (parts.some((part) => part == null)) {
      // Partially written value — treat as missing so the user simply signs in again.
      await clearChunks(key);
      return null;
    }

    return parts.join("");
  },

  async setItem(key: string, value: string): Promise<void> {
    if (Platform.OS === "web") {
      globalThis.localStorage?.setItem(key, value);
      return;
    }

    await clearChunks(key);

    const chunks: string[] = [];
    for (let index = 0; index < value.length; index += CHUNK_SIZE) {
      chunks.push(value.slice(index, index + CHUNK_SIZE));
    }

    await Promise.all(
      chunks.map((chunk, index) => SecureStore.setItemAsync(chunkKey(key, index), chunk)),
    );
    await SecureStore.setItemAsync(countKey(key), String(chunks.length));
  },

  async removeItem(key: string): Promise<void> {
    if (Platform.OS === "web") {
      globalThis.localStorage?.removeItem(key);
      return;
    }

    await clearChunks(key);
  },
};
