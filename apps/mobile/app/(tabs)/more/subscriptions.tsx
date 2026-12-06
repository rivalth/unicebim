import { useEffect, useState } from "react";
import { Alert, View } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useRouter } from "expo-router";
import Animated, { LinearTransition } from "react-native-reanimated";
import {
  createSubscriptionSchema,
  formatTRY,
  toLocalYmd,
  type Subscription,
} from "@unicebim/shared";

import {
  AnimatedMoney,
  Body,
  entrance,
  Button,
  Caption,
  Card,
  Chip,
  EmptyState,
  ErrorState,
  HeroCard,
  IconButton,
  Label,
  Muted,
  Row,
  Screen,
  ScreenSkeleton,
  SectionHeader,
  Segmented,
  Sheet,
  Text,
  TextField,
} from "@/components/ui";
import {
  useCreateSubscription,
  useDeleteSubscription,
  useSubscriptions,
  useUpdateSubscription,
} from "@/hooks/api";
import { toUserMessage } from "@/lib/api";
import { haptics } from "@/lib/haptics";
import { useTheme } from "@/theme";

export default function SubscriptionsScreen() {
  const router = useRouter();
  const { spacing } = useTheme();
  const subscriptions = useSubscriptions();
  const updateSubscription = useUpdateSubscription();
  const deleteSubscription = useDeleteSubscription();

  const [formVisible, setFormVisible] = useState(false);

  const data = subscriptions.data;
  const active = data?.subscriptions.filter((item) => item.is_active) ?? [];
  const paused = data?.subscriptions.filter((item) => !item.is_active) ?? [];

  async function toggleActive(subscription: Subscription) {
    try {
      await updateSubscription.mutateAsync({
        id: subscription.id,
        input: { is_active: !subscription.is_active },
      });
      haptics.success();
    } catch (error) {
      Alert.alert("Güncellenemedi", toUserMessage(error));
    }
  }

  function confirmDelete(subscription: Subscription) {
    Alert.alert("Aboneliği sil", `${subscription.name} silinecek.`, [
      { text: "Vazgeç", style: "cancel" },
      {
        text: "Sil",
        style: "destructive",
        onPress: async () => {
          try {
            await deleteSubscription.mutateAsync(subscription.id);
            haptics.success();
          } catch (error) {
            Alert.alert("Silinemedi", toUserMessage(error));
          }
        },
      },
    ]);
  }

  return (
    <>
      <Screen
        title="Abonelikler"
        subtitle={`${active.length} aktif`}
        onBack={() => router.back()}
        withTabBar
        action={
          <IconButton
            icon="add"
            tone="primary"
            accessibilityLabel="Abonelik ekle"
            onPress={() => setFormVisible(true)}
          />
        }
        refreshing={subscriptions.isRefetching}
        onRefresh={() => subscriptions.refetch()}
      >
        {subscriptions.isPending ? <ScreenSkeleton rows={3} /> : null}

        {subscriptions.isError ? (
          <ErrorState
            message={toUserMessage(subscriptions.error)}
            onRetry={() => subscriptions.refetch()}
          />
        ) : null}

        {data ? (
          <>
            <HeroCard index={0}>
              <Label tone="onColor" style={{ opacity: 0.85 }}>
                AYLIK ABONELİK YÜKÜ
              </Label>
              <AnimatedMoney value={data.monthlyTotal} variant="display" tone="onColor" />
              <Caption tone="onColor" style={{ opacity: 0.85 }}>
                {active.length} aktif abonelik
                {data.upcomingRenewals.length > 0
                  ? ` · ${data.upcomingRenewals.length} tanesi 7 gün içinde yenileniyor`
                  : ""}
              </Caption>
            </HeroCard>

            {data.subscriptions.length === 0 ? (
              <EmptyState
                icon="repeat-outline"
                title="Abonelik yok"
                description="Spotify, Netflix, spor salonu… tekrar eden ödemelerini ekle."
                actionLabel="Abonelik ekle"
                onAction={() => setFormVisible(true)}
              />
            ) : null}

            {active.length > 0 ? <SectionHeader title="Aktif" /> : null}
            {active.map((subscription, index) => (
              <SubscriptionCard
                key={subscription.id}
                subscription={subscription}
                index={index}
                onToggle={() => toggleActive(subscription)}
                onDelete={() => confirmDelete(subscription)}
              />
            ))}

            {paused.length > 0 ? <SectionHeader title="Duraklatılmış" /> : null}
            {paused.map((subscription, index) => (
              <SubscriptionCard
                key={subscription.id}
                subscription={subscription}
                index={index}
                onToggle={() => toggleActive(subscription)}
                onDelete={() => confirmDelete(subscription)}
              />
            ))}

            <View style={{ height: spacing.xxl }} />
          </>
        ) : null}
      </Screen>

      <SubscriptionSheet visible={formVisible} onClose={() => setFormVisible(false)} />
    </>
  );
}

function SubscriptionCard({
  subscription,
  index,
  onToggle,
  onDelete,
}: {
  subscription: Subscription;
  index: number;
  onToggle: () => void;
  onDelete: () => void;
}) {
  const { colors, spacing } = useTheme();
  const renewal = new Date(subscription.next_renewal_date);
  const daysLeft = Number.isFinite(renewal.getTime())
    ? Math.ceil((renewal.getTime() - Date.now()) / 86_400_000)
    : null;

  return (
    <Animated.View
      layout={LinearTransition.springify().damping(20)}
      entering={entrance(index)}
    >
      <Card style={{ opacity: subscription.is_active ? 1 : 0.6 }}>
        <Row gap={spacing.md}>
          <View
            style={{
              width: 44,
              height: 44,
              borderRadius: 14,
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: colors.primarySoft,
            }}
          >
            <Ionicons name="repeat" size={20} color={colors.primary} />
          </View>

          <View style={{ flex: 1, gap: 2 }}>
            <Body style={{ fontWeight: "700" }} numberOfLines={1}>
              {subscription.name}
            </Body>
            <Caption tone={daysLeft !== null && daysLeft <= 3 ? "warning" : "faint"}>
              {subscription.billing_cycle === "monthly" ? "Aylık" : "Yıllık"} ·{" "}
              {daysLeft === null
                ? subscription.next_renewal_date
                : daysLeft < 0
                  ? "yenileme geçti"
                  : daysLeft === 0
                    ? "bugün yenileniyor"
                    : `${daysLeft} gün sonra`}
            </Caption>
          </View>

          <Text variant="heading" tabular>
            {formatTRY(subscription.amount)}
          </Text>
        </Row>

        <Row gap={spacing.sm} style={{ justifyContent: "flex-start" }}>
          <Chip
            label={subscription.is_active ? "Duraklat" : "Aktifleştir"}
            icon={subscription.is_active ? "pause" : "play"}
            active={false}
            onPress={onToggle}
          />
          <IconButton icon="trash-outline" accessibilityLabel="Aboneliği sil" onPress={onDelete} />
        </Row>
      </Card>
    </Animated.View>
  );
}

function SubscriptionSheet({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const { colors } = useTheme();
  const createSubscription = useCreateSubscription();

  const [name, setName] = useState("");
  const [amount, setAmount] = useState("");
  const [billingCycle, setBillingCycle] = useState<"monthly" | "yearly">("monthly");
  const [renewalDate, setRenewalDate] = useState(toLocalYmd());
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!visible) return;
    setName("");
    setAmount("");
    setBillingCycle("monthly");
    setRenewalDate(toLocalYmd());
    setError(null);
  }, [visible]);

  async function onSubmit() {
    setError(null);

    const parsed = createSubscriptionSchema.safeParse({
      name,
      amount,
      currency: "TL",
      billing_cycle: billingCycle,
      next_renewal_date: renewalDate,
      is_active: true,
    });

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Alanları kontrol et.");
      haptics.error();
      return;
    }

    try {
      await createSubscription.mutateAsync(parsed.data);
      haptics.success();
      onClose();
    } catch (mutationError) {
      haptics.error();
      setError(toUserMessage(mutationError));
    }
  }

  return (
    <Sheet
      visible={visible}
      onClose={onClose}
      title="Yeni abonelik"
      subtitle="Tekrar eden ödeme"
      snapPoints={["66%", "92%"]}
      footer={
        <>
          {error ? <Caption tone="expense">{error}</Caption> : null}
          <Button
            label="Aboneliği ekle"
            icon="add"
            onPress={onSubmit}
            loading={createSubscription.isPending}
            size="lg"
          />
        </>
      }
    >
      <TextField
        label="Ad"
        inSheet
        value={name}
        onChangeText={setName}
        placeholder="Spotify"
        icon="pricetag-outline"
      />
      <TextField
        label="Tutar"
        inSheet
        value={amount}
        onChangeText={setAmount}
        keyboardType="decimal-pad"
        placeholder="0"
        prefix="₺"
      />
      <Segmented
        value={billingCycle}
        onChange={setBillingCycle}
        options={[
          { value: "monthly", label: "Aylık", color: colors.primary },
          { value: "yearly", label: "Yıllık", color: colors.accent },
        ]}
      />
      <TextField
        label="Sonraki yenileme"
        inSheet
        value={renewalDate}
        onChangeText={setRenewalDate}
        autoCapitalize="none"
        placeholder="2026-01-31"
        icon="calendar-outline"
      />
      <Muted>Yenileme tarihi geldiğinde panoda hatırlatma görürsün.</Muted>
    </Sheet>
  );
}
