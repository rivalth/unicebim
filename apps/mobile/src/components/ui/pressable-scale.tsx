import type { ReactNode } from "react";
import { Pressable, StyleSheet, type StyleProp, type ViewStyle } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from "react-native-reanimated";

import { haptics } from "@/lib/haptics";
import { motion } from "@/theme";

export type PressableScaleProps = {
  children: ReactNode;
  onPress?: () => void;
  onLongPress?: () => void;
  disabled?: boolean;
  /** How far it shrinks while held. Bigger surfaces need a subtler value. */
  scaleTo?: number;
  haptic?: "none" | "tap" | "press" | "select";
  accessibilityLabel?: string;
  accessibilityRole?: "button" | "link" | "tab";
  style?: StyleProp<ViewStyle>;
};

/**
 * Every tappable surface in the app runs through this so pressing anything
 * feels physical: a spring scale plus a matching haptic tick.
 *
 * `Pressable` is kept as a plain host component with the caller's style, and
 * the animation lives on a wrapper `Animated.View`. Passing `Pressable` through
 * `createAnimatedComponent` swallows touches on the new architecture, which is
 * why the two are not merged.
 */
export function PressableScale({
  children,
  onPress,
  onLongPress,
  disabled = false,
  scaleTo = 0.97,
  haptic = "tap",
  accessibilityLabel,
  accessibilityRole = "button",
  style,
}: PressableScaleProps) {
  const pressed = useSharedValue(0);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: withSpring(1 - pressed.value * (1 - scaleTo), motion.spring) }],
    opacity: withSpring(1 - pressed.value * 0.12, motion.spring),
  }));

  // The wrapper has to inherit how the caller wanted this button to be sized,
  // otherwise `flex: 1` buttons collapse once they gain a parent view.
  const flat = StyleSheet.flatten(style) ?? {};
  const sizing: ViewStyle = {
    flex: flat.flex,
    flexGrow: flat.flexGrow,
    flexShrink: flat.flexShrink,
    flexBasis: flat.flexBasis,
    alignSelf: flat.alignSelf,
    width: flat.width,
    height: flat.height,
    minWidth: flat.minWidth,
    minHeight: flat.minHeight,
    maxWidth: flat.maxWidth,
    maxHeight: flat.maxHeight,
    marginTop: flat.marginTop,
    marginBottom: flat.marginBottom,
    marginLeft: flat.marginLeft,
    marginRight: flat.marginRight,
    margin: flat.margin,
  };

  return (
    <Animated.View style={[sizing, animatedStyle]}>
      <Pressable
        accessibilityLabel={accessibilityLabel}
        accessibilityRole={accessibilityRole}
        disabled={disabled || !onPress}
        onPressIn={() => {
          pressed.value = 1;
        }}
        onPressOut={() => {
          pressed.value = 0;
        }}
        onPress={() => {
          // Run the action first: a missing haptics module must never swallow it.
          onPress?.();
          if (haptic !== "none") haptics[haptic]();
        }}
        onLongPress={onLongPress}
        style={[style, { margin: 0, marginTop: 0, marginBottom: 0, marginLeft: 0, marginRight: 0 }]}
      >
        {children}
      </Pressable>
    </Animated.View>
  );
}
