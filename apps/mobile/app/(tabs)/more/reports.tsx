import { useMemo, useState } from "react";
import { View } from "react-native";
import { useRouter } from "expo-router";
import Animated, { FadeIn } from "react-native-reanimated";
import { formatTRY, toLocalYmd } from "@unicebim/shared";

import {
  entrance,
  AnimatedMoney,
  Body,
  Button,
  Caption,
  Card,
  Chip,
  DonutChart,
  HeroCard,
  Heading,
  Label,
  Muted,
  ProgressBar,
  Row,
  Screen,
  SectionHeader,
  Text,
  TextField,
} from "@/components/ui";
import { useGenerateReport } from "@/hooks/api";
import { toUserMessage } from "@/lib/api";
import { haptics } from "@/lib/haptics";
import { categoryVisual, useTheme } from "@/theme";

function startOfMonth(): string {
  return `${new Date().toISOString().slice(0, 7)}-01`;
}

function monthsAgo(count: number): string {
  const date = new Date();
  date.setMonth(date.getMonth() - count);
  return toLocalYmd(date);
}

export default function ReportsScreen() {
  const router = useRouter();
  const { colors, spacing } = useTheme();
  const generateReport = useGenerateReport();

  const [startDate, setStartDate] = useState(startOfMonth());
  const [endDate, setEndDate] = useState(toLocalYmd());
  const [error, setError] = useState<string | null>(null);

  const report = generateReport.data?.report;
  const stats = report?.statistics;

  const presets = useMemo(
    () => [
      { label: "Bu ay", start: startOfMonth(), end: toLocalYmd() },
      { label: "Son 3 ay", start: monthsAgo(3), end: toLocalYmd() },
      { label: "Son 6 ay", start: monthsAgo(6), end: toLocalYmd() },
      { label: "Son 1 yıl", start: monthsAgo(12), end: toLocalYmd() },
    ],
    [],
  );

  async function onGenerate() {
    setError(null);
    try {
      await generateReport.mutateAsync({
        filters: { startDate, endDate },
        sections: {
          includeProfile: true,
          includeTransactions: false,
          includeWallets: true,
          includeFixedExpenses: true,
          includeStatistics: true,
          includeCategoryBreakdown: true,
          includeDailyBreakdown: false,
          includeMonthlyTrends: true,
        },
      });
      haptics.success();
    } catch (mutationError) {
      haptics.error();
      setError(toUserMessage(mutationError));
    }
  }

  const trendMax = Math.max(
    1,
    ...(report?.monthlyTrends ?? []).map((trend) => Math.max(trend.income, trend.expense)),
  );

  return (
    <Screen title="Raporlar" onBack={() => router.back()} withTabBar>
      <Card index={0}>
        <Heading>Dönem</Heading>

        <Row gap={spacing.sm} style={{ justifyContent: "flex-start", flexWrap: "wrap" }}>
          {presets.map((preset) => (
            <Chip
              key={preset.label}
              label={preset.label}
              active={startDate === preset.start && endDate === preset.end}
              onPress={() => {
                setStartDate(preset.start);
                setEndDate(preset.end);
              }}
            />
          ))}
        </Row>

        <Row gap={spacing.md} style={{ alignItems: "flex-start" }}>
          <View style={{ flex: 1 }}>
            <TextField
              label="Başlangıç"
              value={startDate}
              onChangeText={setStartDate}
              autoCapitalize="none"
              icon="calendar-outline"
            />
          </View>
          <View style={{ flex: 1 }}>
            <TextField
              label="Bitiş"
              value={endDate}
              onChangeText={setEndDate}
              autoCapitalize="none"
              icon="calendar-outline"
            />
          </View>
        </Row>

        {error ? <Caption tone="expense">{error}</Caption> : null}

        <Button
          label="Rapor oluştur"
          icon="analytics-outline"
          onPress={onGenerate}
          loading={generateReport.isPending}
        />
      </Card>

      {stats ? (
        <>
          <HeroCard index={1} tone={stats.netBalance >= 0 ? "income" : "expense"}>
            <Label tone="onColor" style={{ opacity: 0.85 }}>
              NET BAKİYE
            </Label>
            <AnimatedMoney value={stats.netBalance} variant="display" tone="onColor" />
            <Row>
              <View>
                <Caption tone="onColor" style={{ opacity: 0.8 }}>
                  GELİR
                </Caption>
                <Text variant="heading" tone="onColor" tabular>
                  {formatTRY(stats.totalIncome)}
                </Text>
              </View>
              <View style={{ alignItems: "flex-end" }}>
                <Caption tone="onColor" style={{ opacity: 0.8 }}>
                  GİDER
                </Caption>
                <Text variant="heading" tone="onColor" tabular>
                  {formatTRY(stats.totalExpense)}
                </Text>
              </View>
            </Row>
          </HeroCard>

          <Card index={2}>
            <Heading>Özet</Heading>
            <StatRow label="İşlem sayısı" value={String(stats.transactionCount)} />
            <StatRow label="Ortalama işlem" value={formatTRY(stats.averageTransactionAmount)} />
            <StatRow label="En büyük gelir" value={formatTRY(stats.largestIncome)} tone="income" />
            <StatRow label="En büyük gider" value={formatTRY(stats.largestExpense)} tone="expense" />
          </Card>

          {stats.categoryTotals.length > 0 ? (
            <Card index={3}>
              <Heading>Kategoriler</Heading>
              <View style={{ alignItems: "center", paddingVertical: spacing.sm }}>
                <DonutChart
                  slices={stats.categoryTotals.slice(0, 6).map((item) => ({
                    key: item.category,
                    value: item.total,
                    color: categoryVisual(item.category).color,
                  }))}
                  size={180}
                >
                  <View style={{ alignItems: "center" }}>
                    <Caption tone="faint">HARCAMA</Caption>
                    <Text variant="heading" tabular>
                      {formatTRY(stats.totalExpense)}
                    </Text>
                  </View>
                </DonutChart>
              </View>

              {stats.categoryTotals.map((item, index) => {
                const visual = categoryVisual(item.category);
                const share = stats.totalExpense > 0 ? item.total / stats.totalExpense : 0;
                return (
                  <Animated.View
                    key={item.category}
                    entering={FadeIn.delay(index * 60)}
                    style={{ gap: 6 }}
                  >
                    <Row>
                      <View style={{ flexDirection: "row", alignItems: "center", gap: 8, flex: 1 }}>
                        <View
                          style={{
                            width: 10,
                            height: 10,
                            borderRadius: 5,
                            backgroundColor: visual.color,
                          }}
                        />
                        <Body numberOfLines={1}>{item.category}</Body>
                      </View>
                      <View style={{ alignItems: "flex-end" }}>
                        <Body tabular style={{ fontWeight: "700" }}>
                          {formatTRY(item.total)}
                        </Body>
                        <Caption tone="faint">{item.count} işlem</Caption>
                      </View>
                    </Row>
                    <ProgressBar
                      progress={share}
                      color={visual.color}
                      height={5}
                      delay={120 + index * 60}
                    />
                  </Animated.View>
                );
              })}
            </Card>
          ) : null}

          {report?.monthlyTrends && report.monthlyTrends.length > 0 ? (
            <Card index={4}>
              <Heading>Aylık trend</Heading>
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "flex-end",
                  gap: spacing.sm,
                  height: 140,
                  paddingTop: spacing.md,
                }}
              >
                {report.monthlyTrends.slice(-6).map((trend, index) => (
                  <TrendBar
                    key={trend.month}
                    month={trend.month}
                    income={trend.income}
                    expense={trend.expense}
                    max={trendMax}
                    index={index}
                  />
                ))}
              </View>
              <Row gap={spacing.md} style={{ justifyContent: "center" }}>
                <Legend color={colors.income} label="Gelir" />
                <Legend color={colors.expense} label="Gider" />
              </Row>
            </Card>
          ) : null}

          <SectionHeader title="Rapor bilgisi" />
          <Card index={5}>
            <Muted>
              {new Date(report!.generatedAt).toLocaleString("tr-TR")} tarihinde oluşturuldu.
            </Muted>
            <Muted>
              Dönem: {report!.period.start.slice(0, 10)} → {report!.period.end.slice(0, 10)}
            </Muted>
          </Card>
        </>
      ) : null}
    </Screen>
  );
}

function StatRow({
  label,
  value,
  tone = "default",
}: {
  label: string;
  value: string;
  tone?: "default" | "income" | "expense";
}) {
  return (
    <Row>
      <Muted>{label}</Muted>
      <Text variant="body" tone={tone} tabular style={{ fontWeight: "600" }}>
        {value}
      </Text>
    </Row>
  );
}

function TrendBar({
  month,
  income,
  expense,
  max,
  index,
}: {
  month: string;
  income: number;
  expense: number;
  max: number;
  index: number;
}) {
  const { colors, radius } = useTheme();

  return (
    <View style={{ flex: 1, alignItems: "center", gap: 6 }}>
      <View style={{ flex: 1, flexDirection: "row", alignItems: "flex-end", gap: 3 }}>
        <Animated.View
          entering={entrance(index)}
          style={{
            width: 10,
            height: `${Math.max(4, (income / max) * 100)}%`,
            borderRadius: radius.sm,
            backgroundColor: colors.income,
          }}
        />
        <Animated.View
          entering={entrance(index)}
          style={{
            width: 10,
            height: `${Math.max(4, (expense / max) * 100)}%`,
            borderRadius: radius.sm,
            backgroundColor: colors.expense,
          }}
        />
      </View>
      <Caption tone="faint">{month.slice(5)}</Caption>
    </View>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
      <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: color }} />
      <Caption tone="muted">{label}</Caption>
    </View>
  );
}
