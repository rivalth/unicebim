import { useEffect, useRef, useState } from "react";
import type { StyleProp, TextStyle } from "react-native";
import { formatTRY } from "@unicebim/shared";

import { Text, type TextProps } from "@/components/ui/text";
import { motion } from "@/theme";

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

/**
 * Counts from the previous value to the next one instead of snapping.
 *
 * Driven on the JS thread on purpose: it is a single number per screen, and
 * `text` is not an animatable native prop anyway.
 */
export function AnimatedMoney({
  value,
  duration = motion.slow,
  variant = "title",
  tone = "default",
  style,
  fractionDigits = 0,
}: {
  value: number;
  duration?: number;
  variant?: TextProps["variant"];
  tone?: TextProps["tone"];
  style?: StyleProp<TextStyle>;
  fractionDigits?: number;
}) {
  const [displayed, setDisplayed] = useState(value);
  const fromRef = useRef(value);
  const frameRef = useRef<number | null>(null);

  useEffect(() => {
    const from = fromRef.current;
    const delta = value - from;

    if (delta === 0) {
      setDisplayed(value);
      return;
    }

    const startedAt = Date.now();

    const tick = () => {
      const elapsed = Date.now() - startedAt;
      const progress = Math.min(1, elapsed / duration);
      setDisplayed(from + delta * easeOutCubic(progress));

      if (progress < 1) {
        frameRef.current = requestAnimationFrame(tick);
      } else {
        fromRef.current = value;
        frameRef.current = null;
      }
    };

    frameRef.current = requestAnimationFrame(tick);

    return () => {
      if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
      fromRef.current = value;
    };
  }, [value, duration]);

  return (
    <Text variant={variant} tone={tone} tabular style={style}>
      {formatTRY(displayed, {
        maximumFractionDigits: fractionDigits,
        minimumFractionDigits: fractionDigits,
      })}
    </Text>
  );
}
