import { useEffect, useState } from "react";
import { Alert, View } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useRouter } from "expo-router";
import { formatTRY, updateMonthlyBudgetGoalSchema, updateProfileSchema } from "@unicebim/shared";

import {
  Body,
  Button,
  Caption,
  Card,
  ErrorState,
  HeroCard,
  Heading,
  Label,
  Muted,
  Row,
  Screen,
  ScreenSkeleton,
  Text,
  TextField,
} from "@/components/ui";
import {
  useDeleteAccount,
  useProfile,
  useUpdateBudgetSettings,
  useUpdateProfile,
} from "@/hooks/api";
import { toUserMessage } from "@/lib/api";
import { haptics } from "@/lib/haptics";
import { useAuth } from "@/providers/auth-provider";
import { useTheme } from "@/theme";

export default function ProfileScreen() {
  const router = useRouter();
  const { colors, spacing } = useTheme();
  const { signOut } = useAuth();
  const profile = useProfile();
  const updateProfile = useUpdateProfile();
  const updateBudget = useUpdateBudgetSettings();
  const deleteAccount = useDeleteAccount();

  const [fullName, setFullName] = useState("");
  const [budgetGoal, setBudgetGoal] = useState("");
  const [mealPrice, setMealPrice] = useState("");
  const [nextIncomeDate, setNextIncomeDate] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  const data = profile.data?.profile;

  useEffect(() => {
    if (!data) return;
    setFullName(data.full_name ?? "");
    setBudgetGoal(data.monthly_budget_goal === null ? "" : String(data.monthly_budget_goal));
    setMealPrice(data.meal_price === null ? "" : String(data.meal_price));
    setNextIncomeDate(data.next_income_date ?? "");
  }, [data]);

  const mealsAffordable =
    data?.meal_price && data.meal_price > 0 && data.monthly_budget_goal
      ? Math.floor(data.monthly_budget_goal / data.meal_price)
      : null;

  async function onSaveIdentity() {
    setError(null);
    setInfo(null);

    const parsed = updateProfileSchema.safeParse({ full_name: fullName });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Alanları kontrol et.");
      haptics.error();
      return;
    }

    try {
      await updateProfile.mutateAsync(parsed.data);
      haptics.success();
      setInfo("Profil güncellendi.");
    } catch (mutationError) {
      haptics.error();
      setError(toUserMessage(mutationError));
    }
  }

  async function onSaveBudget() {
    setError(null);
    setInfo(null);

    const parsed = updateMonthlyBudgetGoalSchema.safeParse({
      monthlyBudgetGoal: budgetGoal,
      mealPrice,
      nextIncomeDate,
    });

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Alanları kontrol et.");
      haptics.error();
      return;
    }

    try {
      await updateBudget.mutateAsync(parsed.data);
      haptics.success();
      setInfo("Bütçe ayarların kaydedildi.");
    } catch (mutationError) {
      haptics.error();
      setError(toUserMessage(mutationError));
    }
  }

  /**
   * In-app account deletion. Both app stores require this to exist inside the
   * app, not only as a support request, and it must be hard to trigger by
   * accident — hence the two-step confirmation.
   */
  function onDeleteAccount() {
    Alert.alert(
      "Hesabını sil",
      "Tüm işlemlerin, cüzdanların ve profil bilgilerin kalıcı olarak silinecek. Bu işlem geri alınamaz.",
      [
        { text: "Vazgeç", style: "cancel" },
        {
          text: "Devam et",
          style: "destructive",
          onPress: () =>
            Alert.alert("Emin misin?", "Son onay. Hesabın hemen silinecek.", [
              { text: "Vazgeç", style: "cancel" },
              {
                text: "Hesabımı sil",
                style: "destructive",
                onPress: async () => {
                  try {
                    await deleteAccount.mutateAsync();
                    haptics.success();
                    // The account no longer exists; clearing the session sends
                    // the router back to the login screen.
                    await signOut();
                  } catch (error) {
                    haptics.error();
                    Alert.alert("Silinemedi", toUserMessage(error));
                  }
                },
              },
            ]),
        },
      ],
    );
  }

  async function onSignOut() {
    Alert.alert("Çıkış yap", "Oturumun kapatılacak.", [
      { text: "Vazgeç", style: "cancel" },
      {
        text: "Çıkış yap",
        style: "destructive",
        onPress: async () => {
          try {
            await signOut();
          } catch (signOutError) {
            Alert.alert("Çıkış yapılamadı", toUserMessage(signOutError));
          }
        },
      },
    ]);
  }

  return (
    <Screen
      title="Profil"
      onBack={() => router.back()}
      withTabBar
      refreshing={profile.isRefetching}
      onRefresh={() => profile.refetch()}
    >
      {profile.isPending ? <ScreenSkeleton rows={2} /> : null}

      {profile.isError ? (
        <ErrorState message={toUserMessage(profile.error)} onRetry={() => profile.refetch()} />
      ) : null}

      {data ? (
        <>
          <HeroCard index={0}>
            <Label tone="onColor" style={{ opacity: 0.85 }}>
              AYLIK BÜTÇE HEDEFİ
            </Label>
            <Text variant="display" tone="onColor" tabular>
              {data.monthly_budget_goal === null ? "—" : formatTRY(data.monthly_budget_goal)}
            </Text>
            {mealsAffordable !== null ? (
              <Row>
                <Caption tone="onColor" style={{ opacity: 0.85 }}>
                  Yemekhane endeksi
                </Caption>
                <Caption tone="onColor">≈ {mealsAffordable} öğün</Caption>
              </Row>
            ) : null}
          </HeroCard>

          <Card index={1}>
            <Heading>Hesap</Heading>
            <TextField
              label="Ad soyad"
              value={fullName}
              onChangeText={setFullName}
              icon="person-outline"
              placeholder="Ad Soyad"
            />
            <Button
              label="Kaydet"
              icon="checkmark"
              variant="secondary"
              onPress={onSaveIdentity}
              loading={updateProfile.isPending}
            />
          </Card>

          <Card index={2}>
            <Heading>Bütçe ayarları</Heading>
            <TextField
              label="Aylık bütçe hedefi"
              value={budgetGoal}
              onChangeText={setBudgetGoal}
              keyboardType="decimal-pad"
              prefix="₺"
              placeholder="8000"
            />
            <TextField
              label="Yemek fiyatı"
              value={mealPrice}
              onChangeText={setMealPrice}
              keyboardType="decimal-pad"
              prefix="₺"
              placeholder="60"
            />
            <TextField
              label="Sonraki gelir tarihi"
              value={nextIncomeDate}
              onChangeText={setNextIncomeDate}
              autoCapitalize="none"
              icon="calendar-outline"
              placeholder="2026-09-01"
            />
            <Button
              label="Kaydet"
              icon="checkmark"
              onPress={onSaveBudget}
              loading={updateBudget.isPending}
            />
          </Card>

          <Card index={3}>
            <Heading>Özet</Heading>
            <Row>
              <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.sm }}>
                <Ionicons name="home-outline" size={16} color={colors.textMuted} />
                <Muted>Aylık sabit giderler</Muted>
              </View>
              <Body tabular>
                {data.monthly_fixed_expenses === null
                  ? "—"
                  : formatTRY(data.monthly_fixed_expenses)}
              </Body>
            </Row>
            <Row>
              <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.sm }}>
                <Ionicons name="calendar-outline" size={16} color={colors.textMuted} />
                <Muted>Sonraki gelir</Muted>
              </View>
              <Body>{data.next_income_date ?? "—"}</Body>
            </Row>
          </Card>

          {error ? <Caption tone="expense">{error}</Caption> : null}
          {info ? <Caption tone="income">{info}</Caption> : null}

          <Card index={4}>
            <Heading>Verilerin ve hesabın</Heading>
            <Muted>
              Hesabını silmek tüm kayıtlarını kalıcı olarak siler. Silmeden önce verilerini
              Raporlar ekranından dışa aktarabilirsin.
            </Muted>
            <Button
              label="Hesabımı sil"
              variant="danger"
              icon="trash-outline"
              onPress={onDeleteAccount}
              loading={deleteAccount.isPending}
            />
          </Card>

          <Button label="Çıkış yap" variant="ghost" icon="log-out-outline" onPress={onSignOut} />
          <View style={{ height: spacing.xl }} />
        </>
      ) : null}
    </Screen>
  );
}
