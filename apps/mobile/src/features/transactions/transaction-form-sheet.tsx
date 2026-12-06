import { useEffect, useMemo, useState } from "react";
import { View } from "react-native";
import { BottomSheetTextInput } from "@gorhom/bottom-sheet";
import Animated, { FadeIn } from "react-native-reanimated";
import {
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  createTransactionSchema,
  toLocalYmd,
  type Transaction,
  type TransactionType,
} from "@unicebim/shared";

import { Button } from "@/components/ui/button";
import { Chip, CategoryChips } from "@/components/ui/chip";
import { Segmented } from "@/components/ui/segmented";
import { Sheet } from "@/components/ui/sheet";
import { Caption, Label, Text } from "@/components/ui/text";
import { TextField } from "@/components/ui/text-field";
import { useCreateTransaction, useUpdateTransaction, useWallets } from "@/hooks/api";
import { toUserMessage } from "@/lib/api";
import { haptics } from "@/lib/haptics";
import { useTheme } from "@/theme";

function shiftDays(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return toLocalYmd(date);
}

export function TransactionFormSheet({
  visible,
  onClose,
  transaction,
  defaultType = "expense",
}: {
  visible: boolean;
  onClose: () => void;
  transaction?: Transaction | null;
  defaultType?: TransactionType;
}) {
  const { colors, spacing, radius } = useTheme();
  const createTransaction = useCreateTransaction();
  const updateTransaction = useUpdateTransaction();
  const wallets = useWallets();

  const [type, setType] = useState<TransactionType>(defaultType);
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState<string>(EXPENSE_CATEGORIES[0]);
  const [date, setDate] = useState(toLocalYmd());
  const [description, setDescription] = useState("");
  const [walletId, setWalletId] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  const [formError, setFormError] = useState<string | null>(null);

  const isEditing = Boolean(transaction);
  const submitting = createTransaction.isPending || updateTransaction.isPending;
  const categories = type === "income" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  const quickDates = useMemo(
    () => [
      { label: "Bugün", value: toLocalYmd() },
      { label: "Dün", value: shiftDays(-1) },
      { label: "Önceki gün", value: shiftDays(-2) },
    ],
    [],
  );

  useEffect(() => {
    if (!visible) return;

    if (transaction) {
      setType(transaction.type);
      setAmount(String(transaction.amount));
      setCategory(transaction.category);
      setDate(transaction.date.slice(0, 10));
      setDescription(transaction.description ?? "");
      setWalletId(transaction.wallet_id);
    } else {
      setType(defaultType);
      setAmount("");
      setCategory(defaultType === "income" ? INCOME_CATEGORIES[0] : EXPENSE_CATEGORIES[0]);
      setDate(toLocalYmd());
      setDescription("");
      setWalletId(wallets.data?.wallets.find((wallet) => wallet.is_default)?.id ?? null);
    }

    setErrors({});
    setFormError(null);
  }, [visible, transaction, defaultType, wallets.data]);

  function onTypeChange(nextType: TransactionType) {
    setType(nextType);
    const next = nextType === "income" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
    // "Diğer" exists on both sides; anything else has to move to a valid one.
    if (!(next as readonly string[]).includes(category)) setCategory(next[0]);
  }

  async function onSubmit() {
    setFormError(null);

    const parsed = createTransactionSchema.safeParse({
      amount,
      type,
      category,
      date,
      description: description.trim() || null,
      wallet_id: walletId,
    });

    if (!parsed.success) {
      const fieldErrors = parsed.error.flatten().fieldErrors;
      setErrors({
        amount: fieldErrors.amount?.[0],
        category: fieldErrors.category?.[0],
        date: fieldErrors.date?.[0],
        description: fieldErrors.description?.[0],
      });
      haptics.error();
      return;
    }

    setErrors({});

    try {
      if (transaction) {
        await updateTransaction.mutateAsync({ id: transaction.id, input: parsed.data });
      } else {
        await createTransaction.mutateAsync(parsed.data);
      }
      haptics.success();
      onClose();
    } catch (error) {
      haptics.error();
      setFormError(toUserMessage(error));
    }
  }

  const accent = type === "income" ? colors.income : colors.expense;

  return (
    <Sheet
      visible={visible}
      onClose={onClose}
      title={isEditing ? "İşlemi düzenle" : "Yeni işlem"}
      subtitle={type === "income" ? "Gelir kaydı" : "Gider kaydı"}
      snapPoints={["72%", "94%"]}
      footer={
        <>
          {formError ? <Caption tone="expense">{formError}</Caption> : null}
          <Button
            label={isEditing ? "Değişiklikleri kaydet" : "İşlemi ekle"}
            icon={isEditing ? "checkmark" : "add"}
            onPress={onSubmit}
            loading={submitting}
            size="lg"
          />
        </>
      }
    >
      <Segmented
        value={type}
        onChange={onTypeChange}
        options={[
          { value: "expense", label: "Gider", color: colors.expense },
          { value: "income", label: "Gelir", color: colors.income },
        ]}
      />

      {/* Amount is the point of this sheet, so it gets the whole stage. */}
      <View
        style={{
          alignItems: "center",
          paddingVertical: spacing.lg,
          gap: spacing.xs,
          backgroundColor: colors.surfaceMuted,
          borderRadius: radius.lg,
        }}
      >
        <Label tone="muted">Tutar</Label>
        <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.xs }}>
          <Text variant="title" tone="muted">
            ₺
          </Text>
          <BottomSheetTextInput
            value={amount}
            onChangeText={setAmount}
            keyboardType="decimal-pad"
            placeholder="0"
            placeholderTextColor={colors.textFaint}
            style={{
              minWidth: 120,
              textAlign: "center",
              fontSize: 40,
              lineHeight: 46,
              fontWeight: "800",
              color: accent,
              padding: 0,
            }}
          />
        </View>
        {errors.amount ? <Caption tone="expense">{errors.amount}</Caption> : null}
      </View>

      <View style={{ gap: spacing.sm }}>
        <Label tone="muted">Kategori</Label>
        <CategoryChips
          categories={categories}
          value={category}
          onChange={(next) => next && setCategory(next)}
        />
        {errors.category ? <Caption tone="expense">{errors.category}</Caption> : null}
      </View>

      <View style={{ gap: spacing.sm }}>
        <Label tone="muted">Tarih</Label>
        <View style={{ flexDirection: "row", gap: spacing.sm }}>
          {quickDates.map((quick) => (
            <Chip
              key={quick.value}
              label={quick.label}
              active={date === quick.value}
              onPress={() => setDate(quick.value)}
            />
          ))}
        </View>
        <TextField
          label="Tam tarih"
          inSheet
          value={date}
          onChangeText={setDate}
          autoCapitalize="none"
          placeholder="2026-01-31"
          icon="calendar-outline"
          error={errors.date}
        />
      </View>

      <TextField
        label="Açıklama"
        inSheet
        value={description}
        onChangeText={setDescription}
        placeholder="Not ekle (opsiyonel)"
        icon="create-outline"
        error={errors.description}
      />

      {wallets.data && wallets.data.wallets.length > 0 ? (
        <Animated.View entering={FadeIn} style={{ gap: spacing.sm }}>
          <Label tone="muted">Cüzdan</Label>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.sm }}>
            <Chip label="Seçme" active={walletId === null} onPress={() => setWalletId(null)} />
            {wallets.data.wallets.map((wallet) => (
              <Chip
                key={wallet.id}
                label={wallet.name}
                icon="wallet-outline"
                active={walletId === wallet.id}
                onPress={() => setWalletId(wallet.id)}
              />
            ))}
          </View>
        </Animated.View>
      ) : null}
    </Sheet>
  );
}
