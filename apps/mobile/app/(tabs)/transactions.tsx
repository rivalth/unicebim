import { useCallback, useMemo, useState } from "react";
import { Alert, View } from "react-native";
import Animated, { FadeIn, LinearTransition } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  ALL_CATEGORIES,
  formatTRY,
  formatYearMonthTr,
  type Transaction,
  type TransactionType,
} from "@unicebim/shared";

import { MonthPicker, currentYearMonth } from "@/components/month-picker";
import {
  Caption,
  CategoryChips,
  EmptyState,
  ErrorState,
  IconButton,
  Muted,
  Screen,
  Segmented,
  Skeleton,
  Text,
  TAB_BAR_HEIGHT,
} from "@/components/ui";
import { TransactionFormSheet } from "@/features/transactions/transaction-form-sheet";
import { TransactionRow } from "@/features/transactions/transaction-row";
import { useDeleteTransaction, useTransactions } from "@/hooks/api";
import { toUserMessage } from "@/lib/api";
import { haptics } from "@/lib/haptics";
import { useTheme } from "@/theme";

type TypeFilter = TransactionType | "all";

export default function TransactionsScreen() {
  const { colors, spacing, radius } = useTheme();
  const insets = useSafeAreaInsets();

  const [month, setMonth] = useState(currentYearMonth());
  const [typeFilter, setTypeFilter] = useState<TypeFilter>("all");
  const [category, setCategory] = useState<string | null>(null);
  const [formVisible, setFormVisible] = useState(false);
  const [editing, setEditing] = useState<Transaction | null>(null);

  const query = useTransactions({
    month,
    type: typeFilter === "all" ? undefined : typeFilter,
    category: category ?? undefined,
    limit: 50,
  });
  const deleteTransaction = useDeleteTransaction();

  const transactions = useMemo(
    () => query.data?.pages.flatMap((page) => page.transactions) ?? [],
    [query.data],
  );
  const summary = query.data?.pages[0]?.summary;

  const confirmDelete = useCallback(
    (transaction: Transaction) => {
      Alert.alert("İşlemi sil", `${transaction.description || transaction.category} silinecek.`, [
        { text: "Vazgeç", style: "cancel" },
        {
          text: "Sil",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteTransaction.mutateAsync(transaction.id);
              haptics.success();
            } catch (error) {
              haptics.error();
              Alert.alert("Silinemedi", toUserMessage(error));
            }
          },
        },
      ]);
    },
    [deleteTransaction],
  );

  const openEditor = useCallback((transaction: Transaction | null) => {
    setEditing(transaction);
    setFormVisible(true);
  }, []);

  return (
    <>
      <Screen
        title="İşlemler"
        subtitle={formatYearMonthTr(month)}
        withTabBar
        action={
          <IconButton
            icon="add"
            tone="primary"
            accessibilityLabel="İşlem ekle"
            onPress={() => openEditor(null)}
          />
        }
        scroll={false}
        sticky={
          <View style={{ gap: spacing.md }}>
            <MonthPicker month={month} onChange={setMonth} />
            <Segmented
              value={typeFilter}
              onChange={setTypeFilter}
              options={[
                { value: "all", label: "Tümü" },
                { value: "income", label: "Gelir", color: colors.income },
                { value: "expense", label: "Gider", color: colors.expense },
              ]}
            />
            <CategoryChips
              categories={ALL_CATEGORIES}
              value={category}
              onChange={setCategory}
              allowClear
            />
          </View>
        }
        contentStyle={{ flex: 1, gap: 0 }}
      >
        {summary ? (
          <Animated.View
            entering={FadeIn}
            layout={LinearTransition}
            style={{
              flexDirection: "row",
              backgroundColor: colors.surface,
              borderRadius: radius.lg,
              padding: spacing.md,
              marginBottom: spacing.md,
            }}
          >
            <SummaryCell label="Gelir" value={summary.incomeTotal} tone="income" />
            <Divider />
            <SummaryCell label="Gider" value={summary.expenseTotal} tone="expense" />
            <Divider />
            <SummaryCell label="Net" value={summary.netTotal} tone="default" />
          </Animated.View>
        ) : null}

        <Animated.FlatList
          data={transactions}
          keyExtractor={(item) => item.id}
          style={{ flex: 1 }}
          showsVerticalScrollIndicator={false}
          itemLayoutAnimation={LinearTransition.springify().damping(20)}
          contentContainerStyle={{
            gap: spacing.sm,
            paddingBottom: TAB_BAR_HEIGHT + insets.bottom + spacing.xxl,
          }}
          refreshing={query.isRefetching}
          onRefresh={() => query.refetch()}
          onEndReachedThreshold={0.5}
          onEndReached={() => {
            if (query.hasNextPage && !query.isFetchingNextPage) void query.fetchNextPage();
          }}
          renderItem={({ item, index }) => (
            <TransactionRow
              transaction={item}
              index={index}
              onPress={() => openEditor(item)}
              onDelete={() => confirmDelete(item)}
            />
          )}
          ListEmptyComponent={
            query.isPending ? (
              <View style={{ gap: spacing.sm }}>
                {Array.from({ length: 6 }).map((_, index) => (
                  <Skeleton key={index} height={68} radius={radius.lg} delay={index * 60} />
                ))}
              </View>
            ) : query.isError ? (
              <ErrorState message={toUserMessage(query.error)} onRetry={() => query.refetch()} />
            ) : (
              <EmptyState
                icon="receipt-outline"
                title="İşlem yok"
                description="Bu ay ve seçili filtrelere uyan bir kayıt bulunmadı."
                actionLabel="İşlem ekle"
                onAction={() => openEditor(null)}
              />
            )
          }
          ListFooterComponent={
            query.isFetchingNextPage ? (
              <View style={{ paddingVertical: spacing.lg }}>
                <Muted align="center">Daha fazla yükleniyor…</Muted>
              </View>
            ) : transactions.length > 0 && !query.hasNextPage ? (
              <View style={{ paddingVertical: spacing.lg }}>
                <Caption tone="faint" align="center">
                  {transactions.length} işlem · hepsi bu kadar
                </Caption>
              </View>
            ) : null
          }
        />
      </Screen>

      <TransactionFormSheet
        visible={formVisible}
        transaction={editing}
        onClose={() => {
          setFormVisible(false);
          setEditing(null);
        }}
      />
    </>
  );
}

function SummaryCell({
  label,
  value,
  tone,
}: {
  label: string;
  value: number;
  tone: "income" | "expense" | "default";
}) {
  return (
    <View style={{ flex: 1, alignItems: "center", gap: 2 }}>
      <Caption tone="faint">{label.toUpperCase()}</Caption>
      <Text variant="body" tone={tone} tabular style={{ fontWeight: "700" }}>
        {formatTRY(value)}
      </Text>
    </View>
  );
}

function Divider() {
  const { colors } = useTheme();
  return <View style={{ width: 1, backgroundColor: colors.border, marginVertical: 2 }} />;
}
