import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Session } from "@supabase/supabase-js";
import { useQueryClient } from "@tanstack/react-query";

import { supabase } from "@/lib/supabase";

export type AuthState = {
  session: Session | null;
  isLoading: boolean;
  signIn: (input: { email: string; password: string }) => Promise<void>;
  signUp: (input: { email: string; password: string; fullName: string }) => Promise<
    { needsEmailConfirmation: boolean }
  >;
  signOut: () => Promise<void>;
  resendConfirmation: (email: string) => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
};

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const queryClient = useQueryClient();

  useEffect(() => {
    let active = true;

    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      setSession(data.session);
      setIsLoading(false);
    });

    const { data: subscription } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setIsLoading(false);
      if (!nextSession) {
        // Never leak one account's cached data into the next session.
        queryClient.clear();
      }
    });

    return () => {
      active = false;
      subscription.subscription.unsubscribe();
    };
  }, [queryClient]);

  const value = useMemo<AuthState>(
    () => ({
      session,
      isLoading,

      async signIn({ email, password }) {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (error) throw new Error(translateAuthError(error.message));
      },

      async signUp({ email, password, fullName }) {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: { data: { full_name: fullName.trim() } },
        });
        if (error) throw new Error(translateAuthError(error.message));
        return { needsEmailConfirmation: !data.session };
      },

      async signOut() {
        const { error } = await supabase.auth.signOut();
        if (error) throw new Error(translateAuthError(error.message));
        queryClient.clear();
      },

      async resendConfirmation(email) {
        const { error } = await supabase.auth.resend({ type: "signup", email: email.trim() });
        if (error) throw new Error(translateAuthError(error.message));
      },

      async resetPassword(email) {
        const { error } = await supabase.auth.resetPasswordForEmail(email.trim());
        if (error) throw new Error(translateAuthError(error.message));
      },
    }),
    [session, isLoading, queryClient],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside <AuthProvider>.");
  }
  return context;
}

/** Map the handful of Supabase auth errors users actually hit to Turkish. */
function translateAuthError(message: string): string {
  const normalized = message.toLowerCase();

  if (normalized.includes("invalid login credentials")) {
    return "E-posta veya parola hatalı.";
  }
  if (normalized.includes("email not confirmed")) {
    return "E-posta adresin doğrulanmamış. Gelen kutunu kontrol et.";
  }
  if (normalized.includes("user already registered")) {
    return "Bu e-posta ile zaten bir hesap var.";
  }
  if (normalized.includes("rate limit") || normalized.includes("too many requests")) {
    return "Çok fazla deneme. Biraz bekleyip tekrar dene.";
  }
  if (normalized.includes("password should be")) {
    return "Parola en az 8 karakter olmalı.";
  }

  return message;
}
