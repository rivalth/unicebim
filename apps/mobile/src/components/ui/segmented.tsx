import { useState } from "react";
import { LayoutChangeEvent, Pressable, View } from "react-native";
import Animated, { useAnimatedStyle, withSpring } from "react-native-reanimated";

import { Text } from "@/components/ui/text";
import { haptics } from "@/lib/haptics";
import { motion, useTheme } from "@/theme";

export type SegmentedOption<T extends string> = {
  value: T;
  label: string;
  /** Optional accent for the sliding pill (e.g. green for "income"). */
  color?: string;
};

/**
 * Segmented control with a pill that springs between options — the selection
 * moves, it does not blink.
 */
export function Segmented<T extends string>({
  options,
  value,
  onChange,
}: {
  options: SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
}) {
  const { colors, radius, spacing } = useTheme();
  const [trackWidth, setTrackWidth] = useState(0);

  const index = Math.max(
    0,
    options.findIndex((option) => option.value === value),
  );
  const segmentWidth = trackWidth > 0 ? (trackWidth - spacing.xs * 2) / options.length : 0;
  const activeColor = options[index]?.color ?? colors.surface;

  const pillStyle = useAnimatedStyle(() => ({
    width: segmentWidth,
    transform: [{ translateX: withSpring(index * segmentWidth, motion.spring) }],
  }));

  function onLayout(event: LayoutChangeEvent) {
    setTrackWidth(event.nativeEvent.layout.width);
  }

  return (
    <View
      onLayout={onLayout}
      style={{
        flexDirection: "row",
        backgroundColor: colors.surfaceMuted,
        borderRadius: radius.md,
        padding: spacing.xs,
      }}
    >
      {segmentWidth > 0 ? (
        <Animated.View
          style={[
            {
              position: "absolute",
              top: spacing.xs,
              left: spacing.xs,
              bottom: spacing.xs,
              borderRadius: radius.sm,
              backgroundColor: activeColor,
            },
            pillStyle,
          ]}
        />
      ) : null}

      {options.map((option) => {
        const active = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            onPress={() => {
              if (!active) haptics.select();
              onChange(option.value);
            }}
            style={{ flex: 1, paddingVertical: spacing.sm + 2, alignItems: "center" }}
          >
            <Text
              variant="label"
              tone={active ? (option.color ? "onColor" : "default") : "muted"}
              style={{ fontWeight: active ? "700" : "600" }}
            >
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
