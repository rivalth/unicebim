import { useEffect } from "react";
import { View } from "react-native";
import Svg, { Circle, G } from "react-native-svg";
import Animated, {
  Easing,
  useAnimatedProps,
  useSharedValue,
  withDelay,
  withTiming,
} from "react-native-reanimated";

import { motion, useTheme } from "@/theme";

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

export type DonutSlice = {
  key: string;
  value: number;
  color: string;
};

/**
 * Category donut. Each slice sweeps in from zero on mount, one after the other,
 * so the chart reads as "here is where the money went" rather than appearing
 * fully formed.
 */
export function DonutChart({
  slices,
  size = 168,
  thickness = 18,
  children,
}: {
  slices: DonutSlice[];
  size?: number;
  thickness?: number;
  children?: React.ReactNode;
}) {
  const { colors } = useTheme();

  const radius = (size - thickness) / 2;
  const circumference = 2 * Math.PI * radius;
  const total = slices.reduce((sum, slice) => sum + Math.max(0, slice.value), 0);

  let offsetAcc = 0;
  const segments = slices
    .filter((slice) => slice.value > 0)
    .map((slice) => {
      const share = total > 0 ? slice.value / total : 0;
      const segment = { ...slice, share, startAt: offsetAcc };
      offsetAcc += share;
      return segment;
    });

  return (
    <View style={{ width: size, height: size, alignItems: "center", justifyContent: "center" }}>
      <Svg width={size} height={size} style={{ position: "absolute" }}>
        {/* -90° so the first slice starts at 12 o'clock. */}
        <G rotation={-90} originX={size / 2} originY={size / 2}>
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={colors.surfaceMuted}
            strokeWidth={thickness}
            fill="none"
          />
          {segments.map((segment, index) => (
            <Slice
              key={segment.key}
              cx={size / 2}
              cy={size / 2}
              r={radius}
              color={segment.color}
              thickness={thickness}
              circumference={circumference}
              share={segment.share}
              startAt={segment.startAt}
              delay={index * 90}
            />
          ))}
        </G>
      </Svg>
      {children}
    </View>
  );
}

function Slice({
  cx,
  cy,
  r,
  color,
  thickness,
  circumference,
  share,
  startAt,
  delay,
}: {
  cx: number;
  cy: number;
  r: number;
  color: string;
  thickness: number;
  circumference: number;
  share: number;
  startAt: number;
  delay: number;
}) {
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = withDelay(
      delay,
      withTiming(1, { duration: motion.slow, easing: Easing.out(Easing.cubic) }),
    );
  }, [delay, progress, share]);

  const animatedProps = useAnimatedProps(() => {
    const swept = share * progress.value * circumference;
    return {
      strokeDasharray: [swept, circumference - swept],
      strokeDashoffset: -startAt * circumference,
    };
  });

  return (
    <AnimatedCircle
      cx={cx}
      cy={cy}
      r={r}
      stroke={color}
      strokeWidth={thickness}
      strokeLinecap="round"
      fill="none"
      animatedProps={animatedProps}
    />
  );
}
