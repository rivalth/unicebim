"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";

import {
  type CreateWalletFormInput,
  type UpdateWalletFormInput,
  type DeleteWalletInput,
  type TransferBetweenWalletsFormInput,
  createWalletSchema,
  updateWalletSchema,
  deleteWalletSchema,
  transferBetweenWalletsSchema,
} from "@/features/wallets/schemas";
import { logger } from "@/lib/logger";
import { buildRateLimitKey, checkRateLimit, getClientIp, rateLimitPolicies } from "@/lib/security/rate-limit";
import { enforceSameOriginForServerAction } from "@/lib/security/server-action";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import * as walletService from "@/services/wallet.service";

type FieldErrors = Record<string, string[] | undefined>;

export type WalletsActionResult =
  | { ok: true }
  | { ok: false; message: string; fieldErrors?: FieldErrors };

function invalidInputResult(fieldErrors: FieldErrors): WalletsActionResult {
  return { ok: false, message: "Lütfen alanları kontrol edin.", fieldErrors };
}

export async function createWalletAction(
  input: CreateWalletFormInput,
): Promise<WalletsActionResult> {
  const originCheck = await enforceSameOriginForServerAction("createWalletAction");
  if (!originCheck.ok) return { ok: false, message: "Geçersiz istek." };

  const parsed = createWalletSchema.safeParse(input);
  if (!parsed.success) {
    return invalidInputResult(parsed.error.flatten().fieldErrors);
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError) {
    logger.warn("createWallet.getUser failed", {
      requestId: originCheck.requestId,
      message: userError.message,
    });
  }

  if (!user) {
    return { ok: false, message: "Oturum açmanız gerekiyor." };
  }

  const h = await headers();
  const ip = getClientIp(h);
  const rl = await checkRateLimit({
    key: buildRateLimitKey({ scope: "wallets.write", ip, userId: user.id }),
    policy: rateLimitPolicies["wallets.write"],
    requestId: originCheck.requestId,
    context: { action: "createWalletAction", userId: user.id },
  });
  if (!rl.ok) return { ok: false, message: "Çok fazla istek. Lütfen biraz bekleyip tekrar deneyin." };

  const wallet = await walletService.createWallet(
    {
      name: parsed.data.name,
      balance: parsed.data.balance,
      isDefault: parsed.data.isDefault ?? false,
    },
    originCheck.requestId,
  );

  if (!wallet) {
    return { ok: false, message: "Cüzdan oluşturulamadı. Lütfen tekrar deneyin." };
  }

  revalidatePath("/dashboard");
  return { ok: true };
}

export async function updateWalletAction(
  input: UpdateWalletFormInput,
): Promise<WalletsActionResult> {
  const originCheck = await enforceSameOriginForServerAction("updateWalletAction");
  if (!originCheck.ok) return { ok: false, message: "Geçersiz istek." };

  const parsed = updateWalletSchema.safeParse(input);
  if (!parsed.success) {
    return invalidInputResult(parsed.error.flatten().fieldErrors);
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError) {
    logger.warn("updateWallet.getUser failed", {
      requestId: originCheck.requestId,
      message: userError.message,
    });
  }

  if (!user) {
    return { ok: false, message: "Oturum açmanız gerekiyor." };
  }

  const h = await headers();
  const ip = getClientIp(h);
  const rl = await checkRateLimit({
    key: buildRateLimitKey({ scope: "wallets.write", ip, userId: user.id }),
    policy: rateLimitPolicies["wallets.write"],
    requestId: originCheck.requestId,
    context: { action: "updateWalletAction", userId: user.id },
  });
  if (!rl.ok) return { ok: false, message: "Çok fazla istek. Lütfen biraz bekleyip tekrar deneyin." };

  const wallet = await walletService.updateWallet(
    parsed.data.id,
    {
      name: parsed.data.name,
      balance: parsed.data.balance, // Update balance (service handles initial_balance internally)
      isDefault: parsed.data.isDefault,
    },
    originCheck.requestId,
  );

  if (!wallet) {
    return { ok: false, message: "Cüzdan güncellenemedi. Lütfen tekrar deneyin." };
  }

  revalidatePath("/dashboard");
  return { ok: true };
}

export async function deleteWalletAction(
  input: DeleteWalletInput,
): Promise<WalletsActionResult> {
  const originCheck = await enforceSameOriginForServerAction("deleteWalletAction");
  if (!originCheck.ok) return { ok: false, message: "Geçersiz istek." };

  const parsed = deleteWalletSchema.safeParse(input);
  if (!parsed.success) {
    return invalidInputResult(parsed.error.flatten().fieldErrors);
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError) {
    logger.warn("deleteWallet.getUser failed", {
      requestId: originCheck.requestId,
      message: userError.message,
    });
  }

  if (!user) {
    return { ok: false, message: "Oturum açmanız gerekiyor." };
  }

  const h = await headers();
  const ip = getClientIp(h);
  const rl = await checkRateLimit({
    key: buildRateLimitKey({ scope: "wallets.write", ip, userId: user.id }),
    policy: rateLimitPolicies["wallets.write"],
    requestId: originCheck.requestId,
    context: { action: "deleteWalletAction", userId: user.id },
  });
  if (!rl.ok) return { ok: false, message: "Çok fazla istek. Lütfen biraz bekleyip tekrar deneyin." };

  const success = await walletService.deleteWallet(parsed.data.id, originCheck.requestId);

  if (!success) {
    return { ok: false, message: "Cüzdan silinemedi. Bakiye sıfır olmalı veya cüzdan mevcut olmalı." };
  }

  revalidatePath("/dashboard");
  return { ok: true };
}

export async function transferBetweenWalletsAction(
  input: TransferBetweenWalletsFormInput,
): Promise<WalletsActionResult> {
  const originCheck = await enforceSameOriginForServerAction("transferBetweenWalletsAction");
  if (!originCheck.ok) return { ok: false, message: "Geçersiz istek." };

  const parsed = transferBetweenWalletsSchema.safeParse(input);
  if (!parsed.success) {
    return invalidInputResult(parsed.error.flatten().fieldErrors);
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError) {
    logger.warn("transferBetweenWallets.getUser failed", {
      requestId: originCheck.requestId,
      message: userError.message,
    });
  }

  if (!user) {
    return { ok: false, message: "Oturum açmanız gerekiyor." };
  }

  const h = await headers();
  const ip = getClientIp(h);
  const rl = await checkRateLimit({
    key: buildRateLimitKey({ scope: "wallets.write", ip, userId: user.id }),
    policy: rateLimitPolicies["wallets.write"],
    requestId: originCheck.requestId,
    context: { action: "transferBetweenWalletsAction", userId: user.id },
  });
  if (!rl.ok) return { ok: false, message: "Çok fazla istek. Lütfen biraz bekleyip tekrar deneyin." };

  // Transfer logic lives in the service so the web action and `POST /api/wallets/transfer`
  // (used by the mobile app) behave identically.
  const result = await walletService.transferBetweenWallets(parsed.data, originCheck.requestId);

  if (!result.ok) {
    return {
      ok: false,
      message: result.message,
      ...(result.reason === "insufficient_balance"
        ? { fieldErrors: { amount: ["Yetersiz bakiye"] } }
        : {}),
    };
  }

  revalidatePath("/dashboard");
  return { ok: true };
}
