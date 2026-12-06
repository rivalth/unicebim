import { useState } from "react";
import { View } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useRouter } from "expo-router";
import Animated, { FadeIn } from "react-native-reanimated";
import { formatTRY, formatYearMonthTr } from "@unicebim/shared";

import { MonthPicker, currentYearMonth } from "@/components/month-picker";
import {
  entrance,
  AnimatedMoney,
  Body,
  Caption,
  Card,
  CategoryBadge,
  DonutChart,
  ErrorState,
  HeroCard,
  Heading,
  IconButton,
  Label,
  Muted,
  PressableScale,
  ProgressBar,
  Row,
  Screen,
  ScreenSkeleton,
  SectionHeader,
  Text,
} from "@/components/ui";
import { TransactionFormSheet } from "@/features/transactions/transaction-form-sheet";
import { useDashboard } from "@/hooks/api";
import { toUserMessage } from "@/lib/api";
import { categoryVisual, motion, useTheme } from "@/theme";

export default function DashboardScreen() {
  const router = useRouter();
  const { colors, spacing, radius } = useTheme();
  const [month, setMonth] = useState(currentYearMonth());
  const [formVisible, setFormVisible] = useState(false);

  const dashboard = useDashboard(month);
  const data = dashboard.data;

  return (
    <>
      <Screen
        title="Pano"
        subtitle={formatYearMonthTr(month)}
        withTabBar
        refreshing={dashboard.isRefetching}
        onRefresh={() => dashboard.refetch()}
        sticky={<MonthPicker month={month} onChange={setMonth} />}
      >
        {dashboard.isPending ? <ScreenSkeleton /> : null}

        {dashboard.isError ? (
          <ErrorState message={toUserMessage(dashboard.error)} onRetry={() => dashboard.refetch()} />
        ) : null}

        {data ? (
          <>
            <HeroCard index={0}>
              <Row>
                <Label tone="onColor" style={{ opacity: 0.85 }}>
                  BU AY NET
                </Label>
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 4,
                    backgroundColor: "rgba(255,255,255,0.18)",
                    paddingHorizontal: spacing.sm,
                    paddingVertical: 3,
                    borderRadius: radius.full,
                  }}
                >
                  <Ionicons
                    name={data.summary.netTotal >= 0 ? "trending-up" : "trending-down"}
                    size={13}
                    color="#FFFFFF"
                  />
                  <Caption tone="onColor">
                    {data.summary.netTotal >= 0 ? "Artıda" : "Ekside"}
                  </Caption>
                </View>
              </Row>

              <AnimatedMoney value={data.summary.netTotal} variant="display" tone="onColor" />

              <View
                style={{
                  height: 1,
                  backgroundColor: "rgba(255,255,255,0.22)",
                  marginVertical: spacing.xs,
                }}
              />

              <Row>
                <View style={{ gap: 2 }}>
                  <Caption tone="onColor" style={{ opacity: 0.8 }}>
                    GELİR
                  </Caption>
                  <Text variant="heading" tone="onColor" tabular>
                    {formatTRY(data.summary.incomeTotal)}
                  </Text>
                </View>
                <View style={{ gap: 2, alignItems: "flex-end" }}>
                  <Caption tone="onColor" style={{ opacity: 0.8 }}>
                    GİDER
                  </Caption>
                  <Text variant="heading" tone="onColor" tabular>
                    {formatTRY(data.summary.expenseTotal)}
                  </Text>
                </View>
              </Row>
            </HeroCard>

            <QuickActions
              onAdd={() => setFormVisible(true)}
              onPayments={() => router.push("/(tabs)/more/payments")}
              onSubscriptions={() => router.push("/(tabs)/more/subscriptions")}
              onReports={() => router.push("/(tabs)/more/reports")}
            />

            <Row gap={spacing.md} style={{ alignItems: "stretch" }}>
              <StatCard
                index={1}
                icon="wallet-outline"
                label="Toplam bakiye"
                value={data.totalBalance}
                tint={colors.primary}
                onPress={() => router.push("/(tabs)/wallets")}
              />
              <StatCard
                index={2}
                icon="alarm-outline"
                label="Ödenmemiş"
                value={data.unpaidPaymentsTotal}
                tint={colors.warning}
                onPress={() => router.push("/(tabs)/more/payments")}
              />
            </Row>

            <BudgetCard
              goal={data.profile?.monthly_budget_goal ?? null}
              spent={data.summary.expenseTotal}
            />

            <SpendingBreakdown
              categories={data.categoryBreakdown}
              total={data.summary.expenseTotal}
            />

            <MonthlyLoadCard
              fixed={data.fixedExpensesTotal}
              subscriptions={data.subscriptionsMonthlyTotal}
              onFixed={() => router.push("/(tabs)/more/fixed-expenses")}
              onSubscriptions={() => router.push("/(tabs)/more/subscriptions")}
            />

            {data.upcomingPayments.length > 0 ? (
              <>
                <SectionHeader
                  title="Yaklaşan ödemeler"
                  action={
                    <IconButton
                      icon="chevron-forward"
                      accessibilityLabel="Tüm ödemeler"
                      onPress={() => router.push("/(tabs)/more/payments")}
                    />
                  }
                />
                {data.upcomingPayments.slice(0, 3).map((payment, index) => (
                  <Card key={payment.id} index={index} onPress={() => router.push("/(tabs)/more/payments")}>
                    <Row>
                      <View style={{ flex: 1, gap: 2 }}>
                        <Body style={{ fontWeight: "600" }} numberOfLines={1}>
                          {payment.name}
                        </Body>
                        <Caption
                          tone={
                            payment.days_until_due < 0
                              ? "expense"
                              : payment.days_until_due <= 3
                                ? "warning"
                                : "faint"
                          }
                        >
                          {payment.days_until_due < 0
                            ? `${Math.abs(payment.days_until_due)} gün gecikti`
                            : payment.days_until_due === 0
                              ? "Bugün son gün"
                              : `${payment.days_until_due} gün kaldı`}
                        </Caption>
                      </View>
                      <Text variant="body" tabular style={{ fontWeight: "700" }}>
                        {formatTRY(payment.amount)}
                      </Text>
                    </Row>
                  </Card>
                ))}
              </>
            ) : null}

            <SectionHeader
              title="Son işlemler"
              action={
                <IconButton
                  icon="chevron-forward"
                  accessibilityLabel="Tüm işlemler"
                  onPress={() => router.push("/(tabs)/transactions")}
                />
              }
            />

            {data.recentTransactions.length === 0 ? (
              <Card index={0}>
                <Muted align="center">Bu ay henüz işlem yok.</Muted>
              </Card>
            ) : (
              <Card index={0} padded={false} style={{ paddingVertical: spacing.xs }}>
                {data.recentTransactions.slice(0, 6).map((transaction, index) => (
                  <Animated.View
                    key={transaction.id}
                    entering={FadeIn.delay(index * 40).duration(motion.base)}
                  >
                    <View
                      style={{
                        flexDirection: "row",
                        alignItems: "center",
                        gap: spacing.md,
                        paddingHorizontal: spacing.lg,
                        paddingVertical: spacing.md,
                      }}
                    >
                      <CategoryBadge category={transaction.category} size={38} />
                      <View style={{ flex: 1, gap: 1 }}>
                        <Body numberOfLines={1} style={{ fontWeight: "600" }}>
                          {transaction.description || transaction.category}
                        </Body>
                        <Caption tone="faint">{transaction.date.slice(0, 10)}</Caption>
                      </View>
                      <Text
                        variant="body"
                        tone={transaction.type === "income" ? "income" : "default"}
                        tabular
                        style={{ fontWeight: "700" }}
                      >
                        {transaction.type === "income" ? "+" : "−"}
                        {formatTRY(transaction.amount)}
                      </Text>
                    </View>
                  </Animated.View>
                ))}
              </Card>
            )}
          </>
        ) : null}
      </Screen>

      <TransactionFormSheet visible={formVisible} onClose={() => setFormVisible(false)} />
    </>
  );
}

/* ------------------------------ building blocks ------------------------------ */

function QuickActions({
  onAdd,
  onPayments,
  onSubscriptions,
  onReports,
}: {
  onAdd: () => void;
  onPayments: () => void;
  onSubscriptions: () => void;
  onReports: () => void;
}) {
  const { colors, spacing, radius } = useTheme();

  const actions = [
    { icon: "add-circle", label: "İşlem", color: colors.primary, onPress: onAdd },
    { icon: "alarm", label: "Ödeme", color: colors.warning, onPress: onPayments },
    { icon: "repeat", label: "Abonelik", color: colors.accent, onPress: onSubscriptions },
    { icon: "document-text", label: "Rapor", color: colors.income, onPress: onReports },
  ] as const;

  return (
    <Animated.View
      entering={entrance(1)}
      style={{ flexDirection: "row", gap: spacing.sm }}
    >
      {actions.map((action) => (
        <PressableScale
          key={action.label}
          onPress={action.onPress}
          scaleTo={0.94}
          accessibilityLabel={action.label}
          style={{
            flex: 1,
            alignItems: "center",
            gap: spacing.xs,
            paddingVertical: spacing.md,
            borderRadius: radius.lg,
            backgroundColor: colors.surface,
          }}
        >
          <View
            style={{
              width: 38,
              height: 38,
              borderRadius: 19,
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: `${action.color}1F`,
            }}
          >
            <Ionicons name={action.icon} size={19} color={action.color} />
          </View>
          <Caption tone="muted">{action.label}</Caption>
        </PressableScale>
      ))}
    </Animated.View>
  );
}

function StatCard({
  icon,
  label,
  value,
  tint,
  onPress,
  index,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: number;
  tint: string;
  onPress: () => void;
  index: number;
}) {
  const { spacing } = useTheme();

  return (
    <View style={{ flex: 1 }}>
      <Card index={index} onPress={onPress} style={{ gap: spacing.sm }}>
        <View
          style={{
            width: 34,
            height: 34,
            borderRadius: 17,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: `${tint}1F`,
          }}
        >
          <Ionicons name={icon} size={17} color={tint} />
        </View>
        <Muted>{label}</Muted>
        <AnimatedMoney value={value} variant="heading" />
      </Card>
    </View>
  );
}

function BudgetCard({ goal, spent }: { goal: number | null; spent: number }) {
  const { colors, spacing } = useTheme();

  if (goal === null || goal <= 0) return null;

  const ratio = spent / goal;
  const remaining = goal - spent;
  const over = remaining < 0;
  const color = over ? colors.expense : ratio > 0.8 ? colors.warning : colors.income;

  return (
    <Card index={3}>
      <Row>
        <Heading>Aylık bütçe</Heading>
        <Caption tone={over ? "expense" : "muted"}>%{Math.round(ratio * 100)}</Caption>
      </Row>
      <ProgressBar progress={ratio} color={color} height={10} delay={200} />
      <Row style={{ marginTop: spacing.xs }}>
        <Muted>{over ? "Aşım" : "Kalan"}</Muted>
        <Text variant="body" tone={over ? "expense" : "income"} tabular style={{ fontWeight: "700" }}>
          {formatTRY(Math.abs(remaining))}
        </Text>
      </Row>
      <Row>
        <Muted>Hedef</Muted>
        <Body tabular>{formatTRY(goal)}</Body>
      </Row>
    </Card>
  );
}

function SpendingBreakdown({
  categories,
  total,
}: {
  categories: { category: string; total: number; count: number }[];
  total: number;
}) {
  const { spacing } = useTheme();

  if (categories.length === 0) return null;

  const top = categories.slice(0, 5);
  const slices = top.map((item) => ({
    key: item.category,
    value: item.total,
    color: categoryVisual(item.category).color,
  }));

  return (
    <Card index={4}>
      <Heading>Nereye gitti?</Heading>

      <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.lg }}>
        <DonutChart slices={slices}>
          <View style={{ alignItems: "center" }}>
            <Caption tone="faint">TOPLAM</Caption>
            <Text variant="heading" tabular>
              {formatTRY(total)}
            </Text>
          </View>
        </DonutChart>

        <View style={{ flex: 1, gap: spacing.sm }}>
          {top.map((item) => {
            const visual = categoryVisual(item.category);
            const share = total > 0 ? item.total / total : 0;
            return (
              <View key={item.category} style={{ gap: 4 }}>
                <Row>
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 6, flex: 1 }}>
                    <View
                      style={{
                        width: 8,
                        height: 8,
                        borderRadius: 4,
                        backgroundColor: visual.color,
                      }}
                    />
                    <Caption tone="muted" numberOfLines={1}>
                      {item.category}
                    </Caption>
                  </View>
                  <Caption tabular>%{Math.round(share * 100)}</Caption>
                </Row>
              </View>
            );
          })}
        </View>
      </View>
    </Card>
  );
}

function MonthlyLoadCard({
  fixed,
  subscriptions,
  onFixed,
  onSubscriptions,
}: {
  fixed: number;
  subscriptions: number;
  onFixed: () => void;
  onSubscriptions: () => void;
}) {
  const { colors, spacing } = useTheme();
  const total = fixed + subscriptions;

  return (
    <Card index={5}>
      <Row>
        <Heading>Aylık sabit yük</Heading>
        <Text variant="body" tabular style={{ fontWeight: "700" }}>
          {formatTRY(total)}
        </Text>
      </Row>

      <ProgressBar
        progress={total > 0 ? fixed / total : 0}
        color={colors.primary}
        track={colors.accent}
        height={8}
        delay={260}
      />

      <Row gap={spacing.md}>
        <PressableScale onPress={onFixed} style={{ flex: 1 }} scaleTo={0.97}>
          <View style={{ gap: 2 }}>
            <Row>
              <View
                style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: colors.primary }}
              />
              <Caption tone="muted" style={{ flex: 1, marginLeft: 6 }}>
                Sabit gider
              </Caption>
            </Row>
            <Body tabular style={{ fontWeight: "600" }}>
              {formatTRY(fixed)}
            </Body>
          </View>
        </PressableScale>

        <PressableScale onPress={onSubscriptions} style={{ flex: 1 }} scaleTo={0.97}>
          <View style={{ gap: 2 }}>
            <Row>
              <View
                style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: colors.accent }}
              />
              <Caption tone="muted" style={{ flex: 1, marginLeft: 6 }}>
                Abonelik
              </Caption>
            </Row>
            <Body tabular style={{ fontWeight: "600" }}>
              {formatTRY(subscriptions)}
            </Body>
          </View>
        </PressableScale>
      </Row>
    </Card>
  );
}
