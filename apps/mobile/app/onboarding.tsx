import { useState } from "react";
import { View } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useRouter } from "expo-router";
import Animated, { FadeIn } from "react-native-reanimated";
import {
  BUDGET_PRESETS,
  ONBOARDING_STEPS,
  WALLET_PRESETS,
  createWalletSchema,
  formatTRY,
  updateMonthlyBudgetGoalSchema,
  type OnboardingStepId,
} from "@unicebim/shared";

import {
  Body,
  Button,
  Caption,
  Card,
  Chip,
  Display,
  Muted,
  Row,
  Screen,
  Text,
  TextField,
} from "@/components/ui";
import { useCreateWallet, useMe, useUpdateBudgetSettings } from "@/hooks/api";
import { toUserMessage } from "@/lib/api";
import { haptics } from "@/lib/haptics";
import { markOnboardingSeen } from "@/lib/onboarding-state";
import { useTheme } from "@/theme";

const STEP_ICONS: Record<OnboardingStepId, keyof typeof Ionicons.glyphMap> = {
  welcome: "sparkles",
  budget: "trending-up",
  wallet: "wallet",
  done: "checkmark-circle",
};

const PERKS = [
  "Gelir ve giderlerini saniyeler içinde kaydet",
  "Bugün ne kadar harcayabileceğini gör",
  "Kira, abonelik ve sabit giderleri tek yerden takip et",
];

/**
 * Guided first run. Each step writes through the same API the rest of the app
 * uses, so finishing it leaves a normally-configured account behind.
 */
export default function OnboardingScreen() {
  const router = useRouter();
  const { colors, spacing, radius } = useTheme();
  const me = useMe();
  const updateBudget = useUpdateBudgetSettings();
  const createWallet = useCreateWallet();

  const [stepIndex, setStepIndex] = useState(0);
  const [budget, setBudget] = useState("");
  const [mealPrice, setMealPrice] = useState("");
  const [walletName, setWalletName] = useState<string>(WALLET_PRESETS[0]);
  const [walletBalance, setWalletBalance] = useState("");
  const [error, setError] = useState<string | null>(null);

  const step = ONBOARDING_STEPS[stepIndex];
  const pending = updateBudget.isPending || createWallet.isPending;
  const displayName = me.data?.profile?.full_name ?? null;

  function next() {
    setError(null);
    setStepIndex((index) => Math.min(index + 1, ONBOARDING_STEPS.length - 1));
  }

  async function finish() {
    await markOnboardingSeen();
    router.replace("/(tabs)");
  }

  async function saveBudget() {
    setError(null);

    const parsed = updateMonthlyBudgetGoalSchema.safeParse({
      monthlyBudgetGoal: budget,
      mealPrice: mealPrice || null,
      nextIncomeDate: null,
    });

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Geçerli bir tutar gir.");
      haptics.error();
      return;
    }

    try {
      await updateBudget.mutateAsync(parsed.data);
      haptics.success();
      next();
    } catch (mutationError) {
      haptics.error();
      setError(toUserMessage(mutationError));
    }
  }

  async function saveWallet() {
    setError(null);

    const parsed = createWalletSchema.safeParse({
      name: walletName,
      balance: walletBalance || 0,
      isDefault: true,
    });

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Alanları kontrol et.");
      haptics.error();
      return;
    }

    try {
      await createWallet.mutateAsync(parsed.data);
      haptics.success();
      next();
    } catch (mutationError) {
      haptics.error();
      setError(toUserMessage(mutationError));
    }
  }

  return (
    <Screen
      contentStyle={{ gap: spacing.xl }}
      action={
        stepIndex < ONBOARDING_STEPS.length - 1 ? (
          <Button label="Atla" variant="ghost" fullWidth={false} onPress={finish} />
        ) : undefined
      }
    >
      {/* progress */}
      <Row gap={spacing.xs}>
        {ONBOARDING_STEPS.map((item, index) => (
          <View
            key={item.id}
            style={{
              flex: 1,
              height: 5,
              borderRadius: radius.full,
              backgroundColor: index <= stepIndex ? colors.brand : colors.surfaceMuted,
            }}
          />
        ))}
      </Row>

      <Animated.View key={step.id} entering={FadeIn.duration(220)} style={{ gap: spacing.md }}>
        <View
          style={{
            width: 56,
            height: 56,
            borderRadius: radius.lg,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: colors.primarySoft,
          }}
        >
          <Ionicons name={STEP_ICONS[step.id]} size={26} color={colors.primary} />
        </View>

        <Display>
          {step.id === "welcome" && displayName ? `Hoş geldin, ${displayName}!` : step.title}
        </Display>
        <Body tone="muted">{step.description}</Body>
      </Animated.View>

      {step.id === "welcome" ? (
        <View style={{ gap: spacing.md }}>
          {PERKS.map((perk) => (
            <Row key={perk} gap={spacing.md} style={{ justifyContent: "flex-start" }}>
              <View
                style={{
                  width: 24,
                  height: 24,
                  borderRadius: 12,
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor: colors.primarySoft,
                }}
              >
                <Ionicons name="checkmark" size={14} color={colors.primary} />
              </View>
              <Body style={{ flex: 1 }}>{perk}</Body>
            </Row>
          ))}
        </View>
      ) : null}

      {step.id === "budget" ? (
        <View style={{ gap: spacing.lg }}>
          <View style={{ gap: spacing.sm }}>
            <TextField
              label="Aylık bütçe hedefin"
              value={budget}
              onChangeText={setBudget}
              keyboardType="decimal-pad"
              placeholder="8000"
              prefix="₺"
            />
            <Row gap={spacing.sm} style={{ justifyContent: "flex-start", flexWrap: "wrap" }}>
              {BUDGET_PRESETS.map((preset) => (
                <Chip
                  key={preset}
                  label={formatTRY(preset)}
                  active={budget === String(preset)}
                  onPress={() => setBudget(String(preset))}
                />
              ))}
            </Row>
          </View>

          <View style={{ gap: spacing.xs }}>
            <TextField
              label="Okul yemeği fiyatı (opsiyonel)"
              value={mealPrice}
              onChangeText={setMealPrice}
              keyboardType="decimal-pad"
              placeholder="60"
              prefix="₺"
            />
            <Muted>Bunu girersen bakiyeni &quot;kaç öğün&quot; olarak da gösteririz.</Muted>
          </View>
        </View>
      ) : null}

      {step.id === "wallet" ? (
        <View style={{ gap: spacing.lg }}>
          <View style={{ gap: spacing.sm }}>
            <TextField
              label="Cüzdan adı"
              value={walletName}
              onChangeText={setWalletName}
              placeholder="Nakit"
              icon="wallet-outline"
            />
            <Row gap={spacing.sm} style={{ justifyContent: "flex-start", flexWrap: "wrap" }}>
              {WALLET_PRESETS.map((preset) => (
                <Chip
                  key={preset}
                  label={preset}
                  active={walletName === preset}
                  onPress={() => setWalletName(preset)}
                />
              ))}
            </Row>
          </View>

          <TextField
            label="Şu anki bakiye"
            value={walletBalance}
            onChangeText={setWalletBalance}
            keyboardType="decimal-pad"
            placeholder="0"
            prefix="₺"
          />
        </View>
      ) : null}

      {step.id === "done" ? (
        <Card>
          <Muted>Kurulum özetin</Muted>
          <Row>
            <Muted>Aylık bütçe</Muted>
            <Text variant="body" tabular style={{ fontWeight: "700" }}>
              {budget ? formatTRY(Number(budget)) : "—"}
            </Text>
          </Row>
          <Row>
            <Muted>Yemek fiyatı</Muted>
            <Text variant="body" tabular style={{ fontWeight: "700" }}>
              {mealPrice ? formatTRY(Number(mealPrice)) : "—"}
            </Text>
          </Row>
          <Row>
            <Muted>Cüzdan</Muted>
            <Body style={{ fontWeight: "700" }}>{walletName || "—"}</Body>
          </Row>
        </Card>
      ) : null}

      {error ? <Caption tone="expense">{error}</Caption> : null}

      <View style={{ gap: spacing.sm }}>
        {step.id === "welcome" ? (
          <Button label="Başlayalım" icon="arrow-forward" size="lg" onPress={next} />
        ) : null}

        {step.id === "budget" ? (
          <Button
            label="Kaydet ve devam et"
            size="lg"
            loading={pending}
            onPress={saveBudget}
          />
        ) : null}

        {step.id === "wallet" ? (
          <>
            <Button label="Cüzdanı oluştur" size="lg" loading={pending} onPress={saveWallet} />
            <Button label="Bu adımı geç" variant="ghost" onPress={next} />
          </>
        ) : null}

        {step.id === "done" ? (
          <Button label="Panoya git" icon="checkmark" size="lg" onPress={finish} />
        ) : null}
      </View>
    </Screen>
  );
}
