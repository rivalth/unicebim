import { useEffect, useState } from "react";
import { Alert, View } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useRouter } from "expo-router";
import Animated, { LinearTransition } from "react-native-reanimated";
import { createFixedExpenseSchema, formatTRY, type FixedExpense } from "@unicebim/shared";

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
  ProgressBar,
  Row,
  Screen,
  ScreenSkeleton,
  SectionHeader,
  Sheet,
  Text,
  TextField,
} from "@/components/ui";
import {
  useCreateFixedExpense,
  useDeleteFixedExpense,
  useFixedExpenses,
  useUpdateFixedExpense,
} from "@/hooks/api";
import { toUserMessage } from "@/lib/api";
import { haptics } from "@/lib/haptics";
import { useTheme } from "@/theme";

export default function FixedExpensesScreen() {
  const router = useRouter();
  const { colors, spacing } = useTheme();
  const fixedExpenses = useFixedExpenses();
  const deleteFixedExpense = useDeleteFixedExpense();

  const [sheetVisible, setSheetVisible] = useState(false);
  const [editing, setEditing] = useState<FixedExpense | null>(null);

  const list = fixedExpenses.data?.fixedExpenses ?? [];
  const total = fixedExpenses.data?.total ?? 0;
  const largest = list.reduce((max, item) => Math.max(max, item.amount), 0);

  function confirmDelete(expense: FixedExpense) {
    Alert.alert("Sabit gideri sil", `${expense.name} silinecek.`, [
      { text: "Vazgeç", style: "cancel" },
      {
        text: "Sil",
        style: "destructive",
        onPress: async () => {
          try {
            await deleteFixedExpense.mutateAsync(expense.id);
            haptics.success();
          } catch (error) {
            Alert.alert("Silinemedi", toUserMessage(error));
          }
        },
      },
    ]);
  }

  function openSheet(expense: FixedExpense | null) {
    setEditing(expense);
    setSheetVisible(true);
  }

  return (
    <>
      <Screen
        title="Sabit giderler"
        subtitle={`${list.length} kalem`}
        onBack={() => router.back()}
        withTabBar
        action={
          <IconButton
            icon="add"
            tone="primary"
            accessibilityLabel="Sabit gider ekle"
            onPress={() => openSheet(null)}
          />
        }
        refreshing={fixedExpenses.isRefetching}
        onRefresh={() => fixedExpenses.refetch()}
      >
        {fixedExpenses.isPending ? <ScreenSkeleton rows={3} /> : null}

        {fixedExpenses.isError ? (
          <ErrorState
            message={toUserMessage(fixedExpenses.error)}
            onRetry={() => fixedExpenses.refetch()}
          />
        ) : null}

        {fixedExpenses.data ? (
          <>
            <HeroCard index={0}>
              <Label tone="onColor" style={{ opacity: 0.85 }}>
                AYLIK SABİT GİDER
              </Label>
              <AnimatedMoney value={total} variant="display" tone="onColor" />
              <Caption tone="onColor" style={{ opacity: 0.85 }}>
                {list.length} kalem · her ay tekrar eder
              </Caption>
            </HeroCard>

            {list.length === 0 ? (
              <EmptyState
                icon="home-outline"
                title="Sabit gider yok"
                description="Kira, fatura, ulaşım kartı gibi her ay tekrar eden giderleri ekle."
                actionLabel="Sabit gider ekle"
                onAction={() => openSheet(null)}
              />
            ) : (
              <>
                <SectionHeader title="Kalemler" />
                {list.map((expense, index) => (
                  <Animated.View
                    key={expense.id}
                    layout={LinearTransition.springify().damping(20)}
                    entering={entrance(index)}
                  >
                    <Card onPress={() => openSheet(expense)}>
                      <Row gap={spacing.md}>
                        <View
                          style={{
                            width: 42,
                            height: 42,
                            borderRadius: 21,
                            alignItems: "center",
                            justifyContent: "center",
                            backgroundColor: colors.primarySoft,
                          }}
                        >
                          <Ionicons name="home" size={19} color={colors.primary} />
                        </View>

                        <View style={{ flex: 1, gap: 2 }}>
                          <Body style={{ fontWeight: "700" }} numberOfLines={1}>
                            {expense.name}
                          </Body>
                          <Caption tone="faint">
                            toplam içinde %
                            {total > 0 ? Math.round((expense.amount / total) * 100) : 0}
                          </Caption>
                        </View>

                        <Text variant="heading" tabular>
                          {formatTRY(expense.amount)}
                        </Text>

                        <IconButton
                          icon="trash-outline"
                          size={32}
                          accessibilityLabel="Sabit gideri sil"
                          onPress={() => confirmDelete(expense)}
                        />
                      </Row>

                      <ProgressBar
                        progress={largest > 0 ? expense.amount / largest : 0}
                        color={colors.primary}
                        height={5}
                        delay={120 + index * 60}
                      />
                    </Card>
                  </Animated.View>
                ))}
              </>
            )}

            <View style={{ height: spacing.xxl }} />
          </>
        ) : null}
      </Screen>

      <FixedExpenseSheet
        visible={sheetVisible}
        expense={editing}
        onClose={() => {
          setSheetVisible(false);
          setEditing(null);
        }}
      />
    </>
  );
}

function FixedExpenseSheet({
  visible,
  expense,
  onClose,
}: {
  visible: boolean;
  expense: FixedExpense | null;
  onClose: () => void;
}) {
  const createFixedExpense = useCreateFixedExpense();
  const updateFixedExpense = useUpdateFixedExpense();

  const [name, setName] = useState("");
  const [amount, setAmount] = useState("");
  const [error, setError] = useState<string | null>(null);

  const quickNames = ["Kira", "Elektrik", "Su", "İnternet", "Ulaşım"];

  useEffect(() => {
    if (!visible) return;
    setName(expense?.name ?? "");
    setAmount(expense ? String(expense.amount) : "");
    setError(null);
  }, [visible, expense]);

  async function onSubmit() {
    setError(null);

    const parsed = createFixedExpenseSchema.safeParse({ name, amount });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Alanları kontrol et.");
      haptics.error();
      return;
    }

    try {
      if (expense) {
        await updateFixedExpense.mutateAsync({ id: expense.id, input: parsed.data });
      } else {
        await createFixedExpense.mutateAsync(parsed.data);
      }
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
      title={expense ? "Sabit gideri düzenle" : "Yeni sabit gider"}
      subtitle="Her ay tekrar eden bir kalem"
      snapPoints={["56%", "90%"]}
      footer={
        <>
          {error ? <Caption tone="expense">{error}</Caption> : null}
          <Button
            label={expense ? "Değişiklikleri kaydet" : "Sabit gideri ekle"}
            icon={expense ? "checkmark" : "add"}
            onPress={onSubmit}
            loading={createFixedExpense.isPending || updateFixedExpense.isPending}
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
        icon="home-outline"
      />

      <Row gap={8} style={{ justifyContent: "flex-start", flexWrap: "wrap" }}>
        {quickNames.map((quick) => (
          <Chip key={quick} label={quick} active={name === quick} onPress={() => setName(quick)} />
        ))}
      </Row>

      <TextField
        label="Aylık tutar"
        inSheet
        value={amount}
        onChangeText={setAmount}
        keyboardType="decimal-pad"
        placeholder="0"
        prefix="₺"
      />

      <Muted>Sabit giderler panodaki aylık yük hesabına dahil edilir.</Muted>
    </Sheet>
  );
}
