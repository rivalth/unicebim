import type { ReactNode } from "react";
import { StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";

import { PressableScale } from "@/components/ui/pressable-scale";
import { motion, useTheme, type Elevation } from "@/theme";

/**
 * Entrance used everywhere: a short fade with a few pixels of travel.
 * Deliberately plain — content should appear, not perform.
 */
export function entrance(index: number) {
  return FadeInDown.duration(motion.base)
    .delay(Math.min(index, motion.staggerCap) * motion.stagger)
    .withInitialValues({ transform: [{ translateY: motion.enterOffset }] });
}

export type CardProps = {
  children: ReactNode;
  onPress?: () => void;
  elevation?: Elevation;
  padded?: boolean;
  /** Index in a list — drives the staggered entrance. `null` disables it. */
  index?: number | null;
  style?: StyleProp<ViewStyle>;
};

export function Card({
  children,
  onPress,
  elevation = "sm",
  padded = true,
  index = null,
  style,
}: CardProps) {
  const { colors, radius, spacing, shadow } = useTheme();

  const content = (
    <View
      style={[
        {
          backgroundColor: colors.surface,
          borderRadius: radius.lg,
          borderWidth: StyleSheet.hairlineWidth,
          borderColor: colors.border,
          padding: padded ? spacing.lg : 0,
          gap: padded ? spacing.md : 0,
          overflow: "hidden",
        },
        shadow(elevation),
        style,
      ]}
    >
      {children}
    </View>
  );

  const wrapped = onPress ? (
    <PressableScale onPress={onPress} scaleTo={0.985}>
      {content}
    </PressableScale>
  ) : (
    content
  );

  if (index === null) return wrapped;

  return <Animated.View entering={entrance(index)}>{wrapped}</Animated.View>;
}

export type HeroTone = "brand" | "income" | "expense" | "neutral";

/**
 * The one loud surface per screen: a flat brand-coloured block behind the
 * number that matters. Flat on purpose — no gradients anywhere in the app.
 */
export function HeroCard({
  children,
  tone = "brand",
  color,
  style,
  index = null,
}: {
  children: ReactNode;
  tone?: HeroTone;
  /** Explicit fill, used by wallet cards to tell themselves apart. */
  color?: string;
  style?: StyleProp<ViewStyle>;
  index?: number | null;
}) {
  const { colors, radius, spacing, shadow } = useTheme();

  const background =
    color ??
    {
      brand: colors.brand,
      income: colors.income,
      expense: colors.expense,
      neutral: colors.surfaceElevated,
    }[tone];

  const card = (
    <View
      style={[
        {
          backgroundColor: background,
          borderRadius: radius.xl,
          padding: spacing.xl,
          gap: spacing.md,
          overflow: "hidden",
        },
        shadow("md"),
        style,
      ]}
    >
      {children}
    </View>
  );

  if (index === null) return card;

  return <Animated.View entering={entrance(index)}>{card}</Animated.View>;
}
