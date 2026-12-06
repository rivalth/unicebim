import type { ReactNode } from "react";
import { Text as RNText, type StyleProp, type TextStyle } from "react-native";

import { useTheme } from "@/theme";

type Variant = "display" | "title" | "heading" | "body" | "label" | "caption";
type Tone = "default" | "muted" | "faint" | "primary" | "income" | "expense" | "warning" | "onColor";

export type TextProps = {
  children: ReactNode;
  variant?: Variant;
  tone?: Tone;
  align?: "left" | "center" | "right";
  numberOfLines?: number;
  /** Tabular figures keep money columns from jittering while animating. */
  tabular?: boolean;
  style?: StyleProp<TextStyle>;
};

export function Text({
  children,
  variant = "body",
  tone = "default",
  align,
  numberOfLines,
  tabular = false,
  style,
}: TextProps) {
  const { colors, typography } = useTheme();

  const color = {
    default: colors.text,
    muted: colors.textMuted,
    faint: colors.textFaint,
    primary: colors.primary,
    income: colors.income,
    expense: colors.expense,
    warning: colors.warning,
    onColor: "#FFFFFF",
  }[tone];

  const base = typography[variant];

  return (
    <RNText
      numberOfLines={numberOfLines}
      style={[
        {
          color,
          fontSize: base.fontSize,
          lineHeight: base.lineHeight,
          fontWeight: base.fontWeight,
          textAlign: align,
        },
        tabular ? { fontVariant: ["tabular-nums"] } : null,
        style,
      ]}
    >
      {children}
    </RNText>
  );
}

export const Display = (props: Omit<TextProps, "variant">) => <Text {...props} variant="display" />;
export const Title = (props: Omit<TextProps, "variant">) => <Text {...props} variant="title" />;
export const Heading = (props: Omit<TextProps, "variant">) => <Text {...props} variant="heading" />;
export const Body = (props: Omit<TextProps, "variant">) => <Text {...props} variant="body" />;
export const Label = (props: Omit<TextProps, "variant">) => <Text {...props} variant="label" />;
export const Caption = (props: Omit<TextProps, "variant">) => <Text {...props} variant="caption" />;

export const Muted = (props: Omit<TextProps, "variant" | "tone">) => (
  <Text {...props} variant="label" tone="muted" />
);
