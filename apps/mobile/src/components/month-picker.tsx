import { View } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import Animated, { FadeIn } from "react-native-reanimated";
import { formatYearMonthTr, shiftYearMonth } from "@unicebim/shared";

import { PressableScale } from "@/components/ui/pressable-scale";
import { Body, Caption } from "@/components/ui/text";
import { useTheme } from "@/theme";

/** Current month as `YYYY-MM` (UTC, matching how the API buckets months). */
export function currentYearMonth(): string {
  return new Date().toISOString().slice(0, 7);
}

export function MonthPicker({
  month,
  onChange,
}: {
  month: string;
  onChange: (month: string) => void;
}) {
  const { colors, radius, spacing } = useTheme();
  const isCurrent = month === currentYearMonth();

  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        backgroundColor: colors.surfaceMuted,
        borderRadius: radius.full,
        paddingHorizontal: spacing.xs,
        paddingVertical: spacing.xs,
      }}
    >
      <Arrow icon="chevron-back" label="Önceki ay" onPress={() => onChange(shiftYearMonth(month, -1))} />

      <View style={{ alignItems: "center" }}>
        <Animated.View key={month} entering={FadeIn.duration(220)}>
          <Body style={{ fontWeight: "700" }}>{formatYearMonthTr(month)}</Body>
        </Animated.View>
        {isCurrent ? <Caption tone="faint">bu ay</Caption> : null}
      </View>

      <Arrow
        icon="chevron-forward"
        label="Sonraki ay"
        disabled={isCurrent}
        onPress={() => onChange(shiftYearMonth(month, 1))}
      />
    </View>
  );
}

function Arrow({
  icon,
  label,
  onPress,
  disabled = false,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  const { colors } = useTheme();

  return (
    <PressableScale
      onPress={onPress}
      disabled={disabled}
      scaleTo={0.88}
      haptic="select"
      accessibilityLabel={label}
      style={{
        width: 36,
        height: 36,
        borderRadius: 18,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: colors.surface,
        opacity: disabled ? 0.35 : 1,
      }}
    >
      <Ionicons name={icon} size={18} color={colors.text} />
    </PressableScale>
  );
}
