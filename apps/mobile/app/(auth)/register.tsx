import { useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, View } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, { FadeIn } from "react-native-reanimated";
import { registerSchema } from "@unicebim/shared";

import {
  entrance,
  Button,
  Caption,
  Card,
  Muted,
  PressableScale,
  Text,
  TextField,
  Title,
} from "@/components/ui";
import { haptics } from "@/lib/haptics";
import { useAuth } from "@/providers/auth-provider";
import { useTheme } from "@/theme";

export default function RegisterScreen() {
  const { signUp } = useAuth();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors, spacing, radius } = useTheme();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit() {
    setFormError(null);
    setInfo(null);

    const parsed = registerSchema.safeParse({
      fullName,
      email,
      password,
      passwordConfirm,
      acceptTerms,
    });

    if (!parsed.success) {
      const fieldErrors = parsed.error.flatten().fieldErrors;
      setErrors({
        fullName: fieldErrors.fullName?.[0],
        email: fieldErrors.email?.[0],
        password: fieldErrors.password?.[0],
        passwordConfirm: fieldErrors.passwordConfirm?.[0],
        acceptTerms: fieldErrors.acceptTerms?.[0],
      });
      haptics.error();
      return;
    }

    setErrors({});
    setSubmitting(true);
    try {
      const result = await signUp({
        email: parsed.data.email,
        password: parsed.data.password,
        fullName: parsed.data.fullName,
      });

      haptics.success();

      if (result.needsEmailConfirmation) {
        setInfo("Hesabın oluşturuldu. E-postandaki doğrulama bağlantısına tıkla.");
      } else {
        router.replace("/(tabs)");
      }
    } catch (error) {
      haptics.error();
      setFormError(error instanceof Error ? error.message : "Kayıt tamamlanamadı.");
    } finally {
      setSubmitting(false);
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
            paddingTop: insets.top + spacing.xl,
            paddingBottom: insets.bottom + spacing.xl,
            gap: spacing.xl,
          }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Animated.View entering={entrance(0)}>
            <Title>Hesap oluştur</Title>
            <Muted>Bütçeni takip etmeye bugün başla.</Muted>
          </Animated.View>

          <Animated.View
            entering={entrance(1)}
          >
            <Card style={{ gap: spacing.lg }} elevation="md">
              <TextField
                label="Ad soyad"
                value={fullName}
                onChangeText={setFullName}
                autoComplete="name"
                placeholder="Ad Soyad"
                icon="person-outline"
                error={errors.fullName}
              />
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
                autoComplete="new-password"
                placeholder="En az 8 karakter"
                icon="lock-closed-outline"
                error={errors.password}
              />
              <TextField
                label="Parola (tekrar)"
                value={passwordConfirm}
                onChangeText={setPasswordConfirm}
                secureTextEntry
                autoComplete="new-password"
                placeholder="Parolanı tekrar yaz"
                icon="shield-checkmark-outline"
                error={errors.passwordConfirm}
              />

              <PressableScale
                onPress={() => setAcceptTerms((value) => !value)}
                scaleTo={0.99}
                haptic="select"
                accessibilityLabel="Şartları kabul et"
                style={{ flexDirection: "row", alignItems: "center", gap: spacing.md }}
              >
                <View
                  style={{
                    width: 24,
                    height: 24,
                    borderRadius: radius.sm,
                    borderWidth: 2,
                    alignItems: "center",
                    justifyContent: "center",
                    borderColor: acceptTerms ? colors.primary : colors.borderStrong,
                    backgroundColor: acceptTerms ? colors.primary : "transparent",
                  }}
                >
                  {acceptTerms ? <Ionicons name="checkmark" size={15} color="#FFFFFF" /> : null}
                </View>
                <Muted style={{ flex: 1 }}>
                  Gizlilik politikası ve kullanım şartlarını kabul ediyorum.
                </Muted>
              </PressableScale>

              {errors.acceptTerms ? <Caption tone="expense">{errors.acceptTerms}</Caption> : null}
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

              <Button
                label="Hesap oluştur"
                icon="person-add-outline"
                onPress={onSubmit}
                loading={submitting}
                size="lg"
              />
            </Card>
          </Animated.View>

          <View style={{ flex: 1 }} />

          <PressableScale
            onPress={() => router.back()}
            scaleTo={0.97}
            accessibilityLabel="Giriş yap"
          >
            <Text align="center" tone="muted">
              Zaten hesabın var mı?{" "}
              <Text tone="primary" style={{ fontWeight: "700" }}>
                Giriş yap
              </Text>
            </Text>
          </PressableScale>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}
