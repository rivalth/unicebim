import { useEffect, useState } from "react";
import { Alert, View } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useRouter } from "expo-router";
import Animated, { LinearTransition } from "react-native-reanimated";
import { createPaymentSchema, formatTRY, toLocalYmd } from "@unicebim/shared";
import type { PaymentWithAnalysis } from "@unicebim/shared";

import {
  entrance,
  AnimatedMoney,
  Body,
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
  PressableScale,
  ProgressBar,
  Row,
  Screen,
  ScreenSkeleton,
  SectionHeader,
  Sheet,
  Text,
  TextField,
} from "@/components/ui";
import { useCreatePayment, useDeletePayment, usePayments, useUpdatePayment } from "@/hooks/api";
import { toUserMessage } from "@/lib/api";
import { haptics } from "@/lib/haptics";
import { useTheme } from "@/theme";

export default function PaymentsScreen() {
  const router = useRouter();
  const { spacing } = useTheme();
  const payments = usePayments();
  const updatePayment = useUpdatePayment();
  const deletePayment = useDeletePayment();

  const [formVisible, setFormVisible] = useState(false);

  const list = payments.data?.data ?? [];
  const unpaid = list.filter((payment) => !payment.is_paid);
  const paid = list.filter((payment) => payment.is_paid);
  const unpaidTotal = unpaid.reduce((sum, payment) => sum + payment.amount, 0);
  const paidTotal = paid.reduce((sum, payment) => sum + payment.amount, 0);

  async function togglePaid(payment: PaymentWithAnalysis) {
    try {
      await updatePayment.mutateAsync({ id: payment.id, input: { is_paid: !payment.is_paid } });
      haptics.success();
    } catch (error) {
      haptics.error();
      Alert.alert("Güncellenemedi", toUserMessage(error));
    }
  }

  function confirmDelete(payment: PaymentWithAnalysis) {
    Alert.alert("Ödemeyi sil", `${payment.name} silinecek.`, [
      { text: "Vazgeç", style: "cancel" },
      {
        text: "Sil",
        style: "destructive",
        onPress: async () => {
          try {
            await deletePayment.mutateAsync(payment.id);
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
        title="Ödemeler"
        subtitle={`${unpaid.length} bekleyen`}
        onBack={() => router.back()}
        withTabBar
        action={
          <IconButton
            icon="add"
            tone="primary"
            accessibilityLabel="Ödeme ekle"
            onPress={() => setFormVisible(true)}
          />
        }
        refreshing={payments.isRefetching}
        onRefresh={() => payments.refetch()}
      >
        {payments.isPending ? <ScreenSkeleton rows={3} /> : null}

        {payments.isError ? (
          <ErrorState message={toUserMessage(payments.error)} onRetry={() => payments.refetch()} />
        ) : null}

        {payments.data ? (
          <>
            <HeroCard index={0} tone="expense">
              <Label tone="onColor" style={{ opacity: 0.85 }}>
                ÖDENMEMİŞ TOPLAM
              </Label>
              <AnimatedMoney value={unpaidTotal} variant="display" tone="onColor" />
              <View style={{ gap: spacing.xs }}>
                <ProgressBar
                  progress={unpaidTotal + paidTotal > 0 ? paidTotal / (unpaidTotal + paidTotal) : 0}
                  color="#FFFFFF"
                  track="rgba(255,255,255,0.25)"
                  height={6}
                  delay={200}
                />
                <Caption tone="onColor" style={{ opacity: 0.85 }}>
                  {paid.length}/{list.length} ödeme tamamlandı
                </Caption>
              </View>
            </HeroCard>

            {list.length === 0 ? (
              <EmptyState
                icon="alarm-outline"
                title="Ödeme yok"
                description="Kira, yurt ücreti, fatura… vadesi gelenleri buraya ekle."
                actionLabel="Ödeme ekle"
                onAction={() => setFormVisible(true)}
              />
            ) : null}

            {unpaid.length > 0 ? <SectionHeader title="Bekleyen" /> : null}
            {unpaid.map((payment, index) => (
              <PaymentCard
                key={payment.id}
                payment={payment}
                index={index}
                onToggle={() => togglePaid(payment)}
                onDelete={() => confirmDelete(payment)}
              />
            ))}

            {paid.length > 0 ? <SectionHeader title="Ödendi" /> : null}
            {paid.map((payment, index) => (
              <PaymentCard
                key={payment.id}
                payment={payment}
                index={index}
                onToggle={() => togglePaid(payment)}
                onDelete={() => confirmDelete(payment)}
              />
            ))}

            <View style={{ height: spacing.xxl }} />
          </>
        ) : null}
      </Screen>

      <PaymentSheet visible={formVisible} onClose={() => setFormVisible(false)} />
    </>
  );
}

function PaymentCard({
  payment,
  index,
  onToggle,
  onDelete,
}: {
  payment: PaymentWithAnalysis;
  index: number;
  onToggle: () => void;
  onDelete: () => void;
}) {
  const { colors, spacing } = useTheme();

  const overdue = !payment.is_paid && payment.days_until_due < 0;
  const dueSoon = !payment.is_paid && payment.days_until_due >= 0 && payment.days_until_due <= 3;
  const accent = payment.is_paid
    ? colors.income
    : overdue
      ? colors.expense
      : dueSoon
        ? colors.warning
        : colors.primary;

  return (
    <Animated.View
      layout={LinearTransition.springify().damping(20)}
      entering={entrance(index)}
    >
      <Card style={{ opacity: payment.is_paid ? 0.65 : 1 }}>
        <Row gap={spacing.md}>
          <PressableScale
            onPress={onToggle}
            scaleTo={0.88}
            haptic="press"
            accessibilityLabel={payment.is_paid ? "Ödenmedi işaretle" : "Ödendi işaretle"}
            style={{
              width: 44,
              height: 44,
              borderRadius: 22,
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: `${accent}1F`,
              borderWidth: 2,
              borderColor: payment.is_paid ? accent : "transparent",
            }}
          >
            <Ionicons
              name={payment.is_paid ? "checkmark" : "time-outline"}
              size={20}
              color={accent}
            />
          </PressableScale>

          <View style={{ flex: 1, gap: 2 }}>
            <Body
              style={{
                fontWeight: "700",
                textDecorationLine: payment.is_paid ? "line-through" : "none",
              }}
              numberOfLines={1}
            >
              {payment.name}
            </Body>
            <Caption tone={overdue ? "expense" : dueSoon ? "warning" : "faint"}>
              {payment.is_paid
                ? "Ödendi"
                : overdue
                  ? `${Math.abs(payment.days_until_due)} gün gecikti`
                  : payment.days_until_due === 0
                    ? "Bugün son gün"
                    : `${payment.days_until_due} gün kaldı`}{" "}
              · {payment.due_date}
            </Caption>
          </View>

          <View style={{ alignItems: "flex-end", gap: spacing.xs }}>
            <Text variant="heading" tabular>
              {formatTRY(payment.amount)}
            </Text>
            <IconButton
              icon="trash-outline"
              size={32}
              accessibilityLabel="Ödemeyi sil"
              onPress={onDelete}
            />
          </View>
        </Row>
      </Card>
    </Animated.View>
  );
}

function PaymentSheet({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const createPayment = useCreatePayment();

  const [name, setName] = useState("");
  const [amount, setAmount] = useState("");
  const [dueDate, setDueDate] = useState(toLocalYmd());
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!visible) return;
    setName("");
    setAmount("");
    setDueDate(toLocalYmd());
    setError(null);
  }, [visible]);

  const quickNames = ["Kira", "Fatura", "Yurt", "Kredi"];

  async function onSubmit() {
    setError(null);

    const parsed = createPaymentSchema.safeParse({ name, amount, due_date: dueDate });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Alanları kontrol et.");
      haptics.error();
      return;
    }

    try {
      await createPayment.mutateAsync(parsed.data);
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
      title="Yeni ödeme"
      subtitle="Vadesi gelecek bir ödeme"
      snapPoints={["62%", "92%"]}
      footer={
        <>
          {error ? <Caption tone="expense">{error}</Caption> : null}
          <Button
            label="Ödemeyi ekle"
            icon="add"
            onPress={onSubmit}
            loading={createPayment.isPending}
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
        placeholder="Kira"
        icon="document-text-outline"
      />

      <Row gap={8} style={{ justifyContent: "flex-start", flexWrap: "wrap" }}>
        {quickNames.map((quick) => (
          <Chip key={quick} label={quick} active={name === quick} onPress={() => setName(quick)} />
        ))}
      </Row>

      <TextField
        label="Tutar"
        inSheet
        value={amount}
        onChangeText={setAmount}
        keyboardType="decimal-pad"
        placeholder="0"
        prefix="₺"
      />
      <TextField
        label="Vade tarihi"
        inSheet
        value={dueDate}
        onChangeText={setDueDate}
        autoCapitalize="none"
        placeholder="2026-01-31"
        icon="calendar-outline"
      />
      <Muted>Vade tarihi bugünden önce olamaz.</Muted>
    </Sheet>
  );
}
