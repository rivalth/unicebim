import { useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, View } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, { FadeIn } from "react-native-reanimated";
import { loginSchema } from "@unicebim/shared";

import {
  entrance,
  Button,
  Caption,
  Card,
  Display,
  Muted,
  PressableScale,
  Text,
  TextField,
} from "@/components/ui";
import { useAuth } from "@/providers/auth-provider";
import { haptics } from "@/lib/haptics";
import { motion, useTheme } from "@/theme";

export default function LoginScreen() {
  const { signIn, resendConfirmation } = useAuth();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors, spacing, radius, shadow } = useTheme();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit() {
    setFormError(null);
    setInfo(null);

    const parsed = loginSchema.safeParse({ email, password });
    if (!parsed.success) {
      const fieldErrors = parsed.error.flatten().fieldErrors;
      setErrors({ email: fieldErrors.email?.[0], password: fieldErrors.password?.[0] });
      haptics.error();
      return;
    }

    setErrors({});
    setSubmitting(true);
    try {
      await signIn(parsed.data);
      haptics.success();
    } catch (error) {
      haptics.error();
      setFormError(error instanceof Error ? error.message : "Giriş yapılamadı.");
    } finally {
      setSubmitting(false);
    }
  }

  async function onResend() {
    setFormError(null);
    try {
      await resendConfirmation(email);
      setInfo("Doğrulama e-postası tekrar gönderildi.");
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "E-posta gönderilemedi.");
    }
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={{
            flexGrow: 1,
            padding: spacing.lg,
            paddingTop: insets.top + spacing.xxl,
            paddingBottom: insets.bottom + spacing.xl,
            gap: spacing.xl,
          }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Animated.View entering={entrance(0)}>
            <View
              style={[
                {
                  width: 58,
                  height: 58,
                  borderRadius: radius.lg,
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor: colors.primary,
                  marginBottom: spacing.lg,
                },
                shadow("md"),
              ]}
            >
              <Ionicons name="wallet" size={28} color="#FFFFFF" />
            </View>

            <Display>unicebim</Display>
            <Muted>Öğrenci bütçeni tek yerden yönet.</Muted>
          </Animated.View>

          <Animated.View
            entering={entrance(1)}
          >
            <Card style={{ gap: spacing.lg }} elevation="md">
              <TextField
                label="E-posta"
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
                autoComplete="email"
                keyboardType="email-address"
                placeholder="ornek@ogrenci.edu.tr"
                icon="mail-outline"
                error={errors.email}
              />
              <TextField
                label="Parola"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                autoComplete="current-password"
                placeholder="••••••••"
                icon="lock-closed-outline"
                error={errors.password}
              />

              {formError ? (
                <Animated.View entering={FadeIn}>
                  <Caption tone="expense">{formError}</Caption>
                </Animated.View>
              ) : null}
              {info ? (
                <Animated.View entering={FadeIn}>
                  <Caption tone="income">{info}</Caption>
                </Animated.View>
              ) : null}

              <Button label="Giriş yap" icon="log-in-outline" onPress={onSubmit} loading={submitting} size="lg" />
              <Button
                label="Doğrulama e-postasını tekrar gönder"
                variant="ghost"
                onPress={onResend}
              />
            </Card>
          </Animated.View>

          <View style={{ flex: 1 }} />

          <Animated.View entering={FadeIn.delay(motion.slow)}>
            <PressableScale
              onPress={() => router.push("/(auth)/register")}
              scaleTo={0.97}
              accessibilityLabel="Kayıt ol"
            >
              <Text align="center" tone="muted">
                Hesabın yok mu?{" "}
                <Text tone="primary" style={{ fontWeight: "700" }}>
                  Kayıt ol
                </Text>
              </Text>
            </PressableScale>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}
