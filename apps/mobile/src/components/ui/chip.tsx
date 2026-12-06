import Ionicons from "@expo/vector-icons/Ionicons";
import { ScrollView, View } from "react-native";

import { PressableScale } from "@/components/ui/pressable-scale";
import { Text } from "@/components/ui/text";
import { categoryVisual, useTheme } from "@/theme";

export function Chip({
  label,
  active,
  onPress,
  icon,
  color,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
  icon?: keyof typeof Ionicons.glyphMap;
  color?: string;
}) {
  const { colors, radius, spacing } = useTheme();
  const accent = color ?? colors.primary;

  return (
    <PressableScale
      onPress={onPress}
      scaleTo={0.93}
      haptic="select"
      accessibilityLabel={label}
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: spacing.xs + 2,
        paddingVertical: spacing.sm,
        paddingHorizontal: spacing.md,
        borderRadius: radius.full,
        backgroundColor: active ? accent : colors.surfaceMuted,
      }}
    >
      {icon ? (
        <Ionicons name={icon} size={14} color={active ? "#FFFFFF" : colors.textMuted} />
      ) : null}
      <Text variant="label" tone={active ? "onColor" : "muted"} style={{ fontWeight: "700" }}>
        {label}
      </Text>
    </PressableScale>
  );
}

/** Horizontal, scrollable category picker used by filters and the entry form. */
export function CategoryChips({
  categories,
  value,
  onChange,
  allowClear = false,
  clearLabel = "Tümü",
}: {
  categories: readonly string[];
  value: string | null;
  onChange: (value: string | null) => void;
  allowClear?: boolean;
  clearLabel?: string;
}) {
  const { spacing } = useTheme();

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ gap: spacing.sm, paddingRight: spacing.lg }}
    >
      {allowClear ? (
        <Chip label={clearLabel} active={value === null} onPress={() => onChange(null)} icon="apps" />
      ) : null}
      {categories.map((category) => {
        const visual = categoryVisual(category);
        return (
          <Chip
            key={category}
            label={category}
            icon={visual.icon as keyof typeof Ionicons.glyphMap}
            color={visual.color}
            active={value === category}
            onPress={() => onChange(value === category && allowClear ? null : category)}
          />
        );
      })}
    </ScrollView>
  );
}

/** Small circular category badge used in list rows. */
export function CategoryBadge({ category, size = 42 }: { category: string; size?: number }) {
  const visual = categoryVisual(category);

  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: `${visual.color}22`,
      }}
    >
      <Ionicons
        name={visual.icon as keyof typeof Ionicons.glyphMap}
        size={size * 0.45}
        color={visual.color}
      />
    </View>
  );
}
