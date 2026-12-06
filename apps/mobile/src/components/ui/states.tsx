import { useEffect } from "react";
import { View, type DimensionValue } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import Animated, {
  Easing,
  FadeIn,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Body, Heading, Muted } from "@/components/ui/text";
import { useTheme } from "@/theme";

/** Pulsing placeholder block. Composed into screen-shaped skeletons below. */
export function Skeleton({
  width = "100%",
  height = 16,
  radius: overrideRadius,
  delay = 0,
}: {
  width?: DimensionValue;
  height?: number;
  radius?: number;
  delay?: number;
}) {
  const { colors, radius } = useTheme();
  const pulse = useSharedValue(0.5);

  useEffect(() => {
    pulse.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 700, easing: Easing.inOut(Easing.quad) }),
        withTiming(0.45, { duration: 700, easing: Easing.inOut(Easing.quad) }),
      ),
      -1,
      false,
    );
  }, [pulse]);

  const animatedStyle = useAnimatedStyle(() => ({ opacity: pulse.value }));

  return (
    <Animated.View
      entering={FadeIn.delay(delay)}
      style={[
        {
          width,
          height,
          borderRadius: overrideRadius ?? radius.sm,
          backgroundColor: colors.surfaceMuted,
        },
        animatedStyle,
      ]}
    />
  );
}

/** Full-screen loading state shaped like the content it replaces. */
export function ScreenSkeleton({ hero = true, rows = 4 }: { hero?: boolean; rows?: number }) {
  const { spacing, radius } = useTheme();

  return (
    <View style={{ gap: spacing.lg }}>
      {hero ? <Skeleton height={150} radius={radius.xl} /> : null}
      <View style={{ flexDirection: "row", gap: spacing.md }}>
        <Skeleton height={84} radius={radius.lg} width="48%" delay={60} />
        <Skeleton height={84} radius={radius.lg} width="48%" delay={90} />
      </View>
      {Array.from({ length: rows }).map((_, index) => (
        <Skeleton key={index} height={68} radius={radius.lg} delay={120 + index * 60} />
      ))}
    </View>
  );
}

export function EmptyState({
  icon = "sparkles-outline",
  title,
  description,
  actionLabel,
  onAction,
}: {
  icon?: keyof typeof Ionicons.glyphMap;
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  const { colors, spacing } = useTheme();

  return (
    <Card index={0} style={{ alignItems: "center", paddingVertical: spacing.xxl, gap: spacing.md }}>
      <View
        style={{
          width: 64,
          height: 64,
          borderRadius: 32,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: colors.primarySoft,
        }}
      >
        <Ionicons name={icon} size={28} color={colors.primary} />
      </View>
      <Heading align="center">{title}</Heading>
      {description ? <Muted align="center">{description}</Muted> : null}
      {actionLabel && onAction ? (
        <Button label={actionLabel} onPress={onAction} fullWidth={false} />
      ) : null}
    </Card>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  const { colors, spacing } = useTheme();

  return (
    <Card index={0} style={{ gap: spacing.md, alignItems: "center", paddingVertical: spacing.xl }}>
      <View
        style={{
          width: 56,
          height: 56,
          borderRadius: 28,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: colors.expenseSoft,
        }}
      >
        <Ionicons name="cloud-offline-outline" size={26} color={colors.expense} />
      </View>
      <Heading align="center">Bir şeyler ters gitti</Heading>
      <Body tone="muted" align="center">
        {message}
      </Body>
      {onRetry ? (
        <Button label="Tekrar dene" variant="secondary" onPress={onRetry} fullWidth={false} />
      ) : null}
    </Card>
  );
}
