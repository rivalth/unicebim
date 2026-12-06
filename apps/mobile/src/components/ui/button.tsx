import { ActivityIndicator, StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";

import { PressableScale } from "@/components/ui/pressable-scale";
import { Text } from "@/components/ui/text";
import { useTheme } from "@/theme";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
export type ButtonSize = "md" | "lg";

export function Button({
  label,
  onPress,
  variant = "primary",
  size = "md",
  icon,
  loading = false,
  disabled = false,
  fullWidth = true,
  style,
}: {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: keyof typeof Ionicons.glyphMap;
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const { colors, radius, spacing, shadow } = useTheme();

  const height = size === "lg" ? 56 : 48;
  const isDisabled = disabled || loading;

  const inner = (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: spacing.sm,
      }}
    >
      {loading ? (
        <ActivityIndicator color={variant === "secondary" || variant === "ghost" ? colors.text : "#FFFFFF"} />
      ) : (
        <>
          {icon ? (
            <Ionicons
              name={icon}
              size={size === "lg" ? 20 : 18}
              color={variant === "secondary" || variant === "ghost" ? colors.text : "#FFFFFF"}
            />
          ) : null}
          <Text
            variant="body"
            tone={variant === "secondary" || variant === "ghost" ? "default" : "onColor"}
            style={{ fontWeight: "700" }}
          >
            {label}
          </Text>
        </>
      )}
    </View>
  );

  const shell: StyleProp<ViewStyle> = [
    {
      height,
      borderRadius: radius.md,
      paddingHorizontal: spacing.lg,
      alignItems: "center",
      justifyContent: "center",
      alignSelf: fullWidth ? "stretch" : "flex-start",
      opacity: isDisabled ? 0.45 : 1,
    },
    style,
  ];

  if (variant === "primary" || variant === "danger") {
    return (
      <PressableScale
        onPress={onPress}
        disabled={isDisabled}
        haptic="press"
        accessibilityLabel={label}
        style={[
          shell,
          shadow("sm"),
          { backgroundColor: variant === "primary" ? colors.brand : colors.danger },
        ]}
      >
        {inner}
      </PressableScale>
    );
  }

  return (
    <PressableScale
      onPress={onPress}
      disabled={isDisabled}
      accessibilityLabel={label}
      style={[
        shell,
        {
          backgroundColor: variant === "secondary" ? colors.surfaceMuted : "transparent",
          borderWidth: variant === "ghost" ? StyleSheet.hairlineWidth : 0,
          borderColor: colors.borderStrong,
        },
      ]}
    >
      {inner}
    </PressableScale>
  );
}

/** Compact circular action, used for row-level actions and sheet close buttons. */
export function IconButton({
  icon,
  onPress,
  tone = "muted",
  size = 40,
  accessibilityLabel,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  onPress: () => void;
  tone?: "muted" | "danger" | "primary";
  size?: number;
  accessibilityLabel: string;
}) {
  const { colors } = useTheme();

  const color =
    tone === "danger" ? colors.expense : tone === "primary" ? colors.primary : colors.textMuted;
  const background =
    tone === "danger" ? colors.expenseSoft : tone === "primary" ? colors.primarySoft : colors.surfaceMuted;

  return (
    <PressableScale
      onPress={onPress}
      scaleTo={0.9}
      accessibilityLabel={accessibilityLabel}
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: background,
      }}
    >
      <Ionicons name={icon} size={size * 0.45} color={color} />
    </PressableScale>
  );
}
