import { useState } from "react";
import { Platform, Pressable, StyleSheet, View, type LayoutChangeEvent } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { BlurView } from "expo-blur";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, { useAnimatedStyle, useDerivedValue, withSpring } from "react-native-reanimated";
import type { MaterialTopTabBarProps } from "@react-navigation/material-top-tabs";

import { PressableScale } from "@/components/ui/pressable-scale";
import { Caption } from "@/components/ui/text";
import { TAB_BAR_HEIGHT } from "@/components/ui/screen";
import { haptics } from "@/lib/haptics";
import { motion, useTheme } from "@/theme";

const ICONS: Record<
  string,
  { active: keyof typeof Ionicons.glyphMap; inactive: keyof typeof Ionicons.glyphMap }
> = {
  index: { active: "pie-chart", inactive: "pie-chart-outline" },
  transactions: { active: "swap-vertical", inactive: "swap-vertical-outline" },
  wallets: { active: "wallet", inactive: "wallet-outline" },
  more: { active: "grid", inactive: "grid-outline" },
};

const LABELS: Record<string, string> = {
  index: "Pano",
  transactions: "İşlemler",
  wallets: "Cüzdanlar",
  more: "Daha fazla",
};

/** Slot index (of 5) each tab occupies — the middle one belongs to the add button. */
const SLOT_OF_TAB = [0, 1, 3, 4];
const CENTER_SLOT = 2;
const SLOT_COUNT = 5;
/** How far the "+" rises above the bar. */
const CENTER_LIFT = 18;

export type FloatingTabBarProps = MaterialTopTabBarProps & {
  /** Fired by the central "+" — the app's primary action. */
  onCenterPress: () => void;
};

/**
 * Floating tab bar with the add action in the middle.
 *
 * It hovers over the content instead of occupying a strip, so there is no dead
 * band under the app: the only space below is the device's safe area. The
 * selection pill springs between tabs and follows horizontal swipes.
 */
export function FloatingTabBar({ state, navigation, onCenterPress }: FloatingTabBarProps) {
  const insets = useSafeAreaInsets();
  const { colors, radius, spacing, shadow, isDark } = useTheme();
  const [width, setWidth] = useState(0);

  const slotWidth = width > 0 ? (width - spacing.xs * 2) / SLOT_COUNT : 0;
  const activeSlot = useDerivedValue(
    () => SLOT_OF_TAB[state.index] ?? 0,
    [state.index],
  );

  const pillStyle = useAnimatedStyle(() => ({
    width: slotWidth,
    transform: [{ translateX: withSpring(activeSlot.value * slotWidth, motion.spring) }],
  }));

  function onLayout(event: LayoutChangeEvent) {
    setWidth(event.nativeEvent.layout.width);
  }

  return (
    <View
      pointerEvents="box-none"
      style={{
        position: "absolute",
        left: spacing.lg,
        right: spacing.lg,
        bottom: insets.bottom > 0 ? insets.bottom : spacing.md,
        // Tall enough to contain the raised "+": a child sticking out of its
        // parent does not receive touches on Android.
        height: TAB_BAR_HEIGHT + CENTER_LIFT,
        justifyContent: "flex-end",
      }}
    >
      <View
        onLayout={onLayout}
        style={[
          {
            height: TAB_BAR_HEIGHT,
            borderRadius: radius.full,
            borderWidth: StyleSheet.hairlineWidth,
            borderColor: colors.borderStrong,
            backgroundColor: Platform.OS === "android" ? colors.surfaceElevated : "transparent",
          },
          shadow("lg"),
        ]}
      >
        <View style={[StyleSheet.absoluteFill, { borderRadius: radius.full, overflow: "hidden" }]}>
          {Platform.OS === "ios" ? (
            <BlurView intensity={40} tint={isDark ? "dark" : "light"} style={StyleSheet.absoluteFill} />
          ) : null}
          <View
            style={[
              StyleSheet.absoluteFill,
              { backgroundColor: isDark ? "rgba(18,20,31,0.78)" : "rgba(255,255,255,0.78)" },
            ]}
          />
        </View>

        <View style={{ flex: 1, flexDirection: "row", padding: spacing.xs }}>
          {slotWidth > 0 ? (
            <Animated.View
              style={[
                {
                  position: "absolute",
                  top: spacing.xs,
                  bottom: spacing.xs,
                  left: spacing.xs,
                  borderRadius: radius.full,
                  backgroundColor: colors.primarySoft,
                },
                pillStyle,
              ]}
            />
          ) : null}

          {Array.from({ length: SLOT_COUNT }).map((_, slot) => {
            if (slot === CENTER_SLOT) {
              return <View key="center" style={{ flex: 1 }} />;
            }

            const tabIndex = SLOT_OF_TAB.indexOf(slot);
            const route = state.routes[tabIndex];
            if (!route) return <View key={`empty-${slot}`} style={{ flex: 1 }} />;

            const focused = state.index === tabIndex;
            const icon = ICONS[route.name] ?? { active: "ellipse", inactive: "ellipse-outline" };

            return (
              <TabItem
                key={route.key}
                label={LABELS[route.name] ?? route.name}
                icon={focused ? icon.active : icon.inactive}
                focused={focused}
                onPress={() => {
                  const event = navigation.emit({
                    type: "tabPress",
                    target: route.key,
                    canPreventDefault: true,
                  });

                  if (!focused && !event.defaultPrevented) {
                    haptics.select();
                    navigation.navigate(route.name);
                  }
                }}
              />
            );
          })}
        </View>
      </View>

      {/* Primary action, lifted above the bar so it reads as "the" button. */}
      <View
        pointerEvents="box-none"
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 0,
          alignItems: "center",
        }}
      >
        <PressableScale
          onPress={onCenterPress}
          haptic="press"
          scaleTo={0.9}
          accessibilityLabel="Yeni işlem"
          style={[
            {
              width: 56,
              height: 56,
              borderRadius: 28,
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: colors.brand,
              borderWidth: 4,
              borderColor: colors.background,
            },
            shadow("md"),
          ]}
        >
          <Ionicons name="add" size={26} color="#FFFFFF" />
        </PressableScale>
      </View>
    </View>
  );
}

function TabItem({
  label,
  icon,
  focused,
  onPress,
}: {
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  focused: boolean;
  onPress: () => void;
}) {
  const { colors } = useTheme();

  const iconStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: withSpring(focused ? -1 : 0, motion.spring) }],
  }));

  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityState={{ selected: focused }}
      accessibilityLabel={label}
      onPress={onPress}
      style={{ flex: 1, alignItems: "center", justifyContent: "center", gap: 2 }}
    >
      <Animated.View style={iconStyle}>
        <Ionicons name={icon} size={21} color={focused ? colors.primary : colors.textMuted} />
      </Animated.View>
      <Caption tone={focused ? "primary" : "muted"} numberOfLines={1}>
        {label}
      </Caption>
    </Pressable>
  );
}
