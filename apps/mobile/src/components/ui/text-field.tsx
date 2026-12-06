import { useState } from "react";
import { StyleSheet, TextInput, View, type TextInputProps } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { BottomSheetTextInput } from "@gorhom/bottom-sheet";
import Animated, {
  FadeIn,
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

import { Caption, Label } from "@/components/ui/text";
import { motion, useTheme } from "@/theme";

const AnimatedView = Animated.View;

export type TextFieldProps = TextInputProps & {
  label: string;
  error?: string;
  icon?: keyof typeof Ionicons.glyphMap;
  /** Prefix rendered inside the field, e.g. the currency symbol. */
  prefix?: string;
  /**
   * Inputs rendered inside a bottom sheet must use the sheet's own TextInput so
   * the sheet can follow the keyboard.
   */
  inSheet?: boolean;
};

export function TextField({
  label,
  error,
  icon,
  prefix,
  inSheet = false,
  style,
  onFocus,
  onBlur,
  ...inputProps
}: TextFieldProps) {
  const { colors, radius, spacing, typography } = useTheme();
  const [focused, setFocused] = useState(false);
  const focus = useSharedValue(0);

  const Input = inSheet ? BottomSheetTextInput : TextInput;

  const borderStyle = useAnimatedStyle(() => ({
    borderColor: interpolateColor(
      focus.value,
      [0, 1],
      [error ? colors.expense : colors.border, error ? colors.expense : colors.primary],
    ),
    backgroundColor: interpolateColor(
      focus.value,
      [0, 1],
      [colors.surfaceMuted, colors.surface],
    ),
  }));

  return (
    <View style={{ gap: spacing.xs + 2 }}>
      <Label tone={focused ? "primary" : "muted"}>{label}</Label>

      <AnimatedView
        style={[
          {
            flexDirection: "row",
            alignItems: "center",
            gap: spacing.sm,
            borderRadius: radius.md,
            borderWidth: 1.5,
            paddingHorizontal: spacing.md,
            minHeight: 52,
          },
          borderStyle,
        ]}
      >
        {icon ? (
          <Ionicons name={icon} size={18} color={focused ? colors.primary : colors.textFaint} />
        ) : null}
        {prefix ? <Label tone="faint">{prefix}</Label> : null}

        <Input
          placeholderTextColor={colors.textFaint}
          onFocus={(event) => {
            setFocused(true);
            focus.value = withTiming(1, { duration: motion.fast });
            onFocus?.(event);
          }}
          onBlur={(event) => {
            setFocused(false);
            focus.value = withTiming(0, { duration: motion.fast });
            onBlur?.(event);
          }}
          style={[
            {
              flex: 1,
              color: colors.text,
              fontSize: typography.body.fontSize,
              fontWeight: "600",
              paddingVertical: spacing.md,
            },
            style as never,
          ]}
          {...inputProps}
        />
      </AnimatedView>

      {error ? (
        <Animated.View entering={FadeIn.duration(motion.fast)}>
          <Caption tone="expense">{error}</Caption>
        </Animated.View>
      ) : null}
    </View>
  );
}

export const fieldSeparator = StyleSheet.hairlineWidth;
