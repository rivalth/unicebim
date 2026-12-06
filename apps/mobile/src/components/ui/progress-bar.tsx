import { useEffect } from "react";
import { View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
  Easing,
} from "react-native-reanimated";

import { motion, useTheme } from "@/theme";

export function ProgressBar({
  /** 0..1 — values above 1 are clamped and rendered in the "over budget" tone. */
  progress,
  color,
  height = 8,
  delay = 0,
  track,
}: {
  progress: number;
  color?: string;
  height?: number;
  delay?: number;
  track?: string;
}) {
  const { colors, radius } = useTheme();
  const width = useSharedValue(0);

  const clamped = Math.max(0, Math.min(1, Number.isFinite(progress) ? progress : 0));

  useEffect(() => {
    width.value = withDelay(
      delay,
      withTiming(clamped, { duration: motion.slow, easing: Easing.out(Easing.cubic) }),
    );
  }, [clamped, delay, width]);

  const animatedStyle = useAnimatedStyle(() => ({
    width: `${width.value * 100}%`,
  }));

  return (
    <View
      style={{
        height,
        borderRadius: radius.full,
        backgroundColor: track ?? colors.surfaceMuted,
        overflow: "hidden",
      }}
    >
      <Animated.View
        style={[
          { height: "100%", borderRadius: radius.full, backgroundColor: color ?? colors.primary },
          animatedStyle,
        ]}
      />
    </View>
  );
}
