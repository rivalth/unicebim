import type { ReactNode } from "react";
import { RefreshControl, View, type StyleProp, type ViewStyle } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
} from "react-native-reanimated";

import { IconButton } from "@/components/ui/button";
import { Heading, Muted, Title } from "@/components/ui/text";
import { useTheme } from "@/theme";

/** Height of the floating tab bar, excluding the safe-area inset below it. */
export const TAB_BAR_HEIGHT = 62;

export function useScreenBottomPadding(withTabBar: boolean) {
  const insets = useSafeAreaInsets();
  const { spacing } = useTheme();

  // The tab bar floats above the content, so the scroll view has to end above it —
  // no extra dead space, just enough to clear the bar.
  return withTabBar ? TAB_BAR_HEIGHT + insets.bottom + spacing.md : insets.bottom + spacing.lg;
}

export type ScreenProps = {
  children: ReactNode;
  title?: string;
  subtitle?: string;
  /** Rendered on the right of the large title (filters, add buttons). */
  action?: ReactNode;
  /** Shows a back chevron left of the title. */
  onBack?: () => void;
  /** Pinned under the header, outside the scroll area (filters, month picker). */
  sticky?: ReactNode;
  refreshing?: boolean;
  onRefresh?: () => void;
  withTabBar?: boolean;
  scroll?: boolean;
  /**
   * Set to false when a navigator header already covers the status bar
   * (stack screens), so the content is not pushed down twice.
   */
  topInset?: boolean;
  contentStyle?: StyleProp<ViewStyle>;
};

/**
 * Standard screen frame: safe-area aware, large title that shrinks into a
 * compact header as you scroll, pull-to-refresh, and bottom padding that
 * accounts for the floating tab bar.
 */
export function Screen({
  children,
  title,
  subtitle,
  action,
  onBack,
  sticky,
  refreshing,
  onRefresh,
  withTabBar = false,
  scroll = true,
  topInset = true,
  contentStyle,
}: ScreenProps) {
  const insets = useSafeAreaInsets();
  const { colors, spacing } = useTheme();
  const scrollY = useSharedValue(0);
  const bottomPadding = useScreenBottomPadding(withTabBar);

  const onScroll = useAnimatedScrollHandler((event) => {
    scrollY.value = event.contentOffset.y;
  });

  const largeTitleStyle = useAnimatedStyle(() => ({
    opacity: interpolate(scrollY.value, [0, 48], [1, 0], Extrapolation.CLAMP),
    transform: [
      { translateY: interpolate(scrollY.value, [0, 48], [0, -8], Extrapolation.CLAMP) },
      { scale: interpolate(scrollY.value, [0, 48], [1, 0.96], Extrapolation.CLAMP) },
    ],
  }));

  const compactTitleStyle = useAnimatedStyle(() => ({
    opacity: interpolate(scrollY.value, [40, 84], [0, 1], Extrapolation.CLAMP),
    transform: [{ translateY: interpolate(scrollY.value, [40, 84], [6, 0], Extrapolation.CLAMP) }],
  }));

  const hairlineStyle = useAnimatedStyle(() => ({
    opacity: interpolate(scrollY.value, [40, 84], [0, 1], Extrapolation.CLAMP),
  }));

  const content = (
    <View style={[{ gap: spacing.md }, contentStyle]}>{children}</View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {title ? (
        <View
          style={{
            paddingTop: insets.top + spacing.sm,
            paddingHorizontal: spacing.lg,
            paddingBottom: spacing.sm,
            backgroundColor: colors.background,
            zIndex: 10,
          }}
        >
          <View style={{ minHeight: 34, justifyContent: "center" }}>
            <Animated.View
              style={[
                {
                  position: "absolute",
                  left: 0,
                  right: 0,
                  flexDirection: "row",
                  alignItems: "center",
                  gap: spacing.sm,
                },
                compactTitleStyle,
              ]}
              pointerEvents={onBack ? "box-none" : "none"}
            >
              {onBack ? (
                <IconButton icon="chevron-back" accessibilityLabel="Geri" size={34} onPress={onBack} />
              ) : null}
              <Heading numberOfLines={1} style={{ flex: 1 }}>
                {title}
              </Heading>
            </Animated.View>

            <Animated.View
              style={[
                {
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: spacing.sm,
                },
                largeTitleStyle,
              ]}
            >
              {onBack ? (
                <IconButton icon="chevron-back" accessibilityLabel="Geri" onPress={onBack} />
              ) : null}
              <View style={{ flex: 1 }}>
                <Title numberOfLines={1}>{title}</Title>
                {subtitle ? <Muted numberOfLines={1}>{subtitle}</Muted> : null}
              </View>
              {action}
            </Animated.View>
          </View>

          {sticky ? <View style={{ marginTop: spacing.md }}>{sticky}</View> : null}

          <Animated.View
            style={[
              {
                position: "absolute",
                left: 0,
                right: 0,
                bottom: 0,
                height: 1,
                backgroundColor: colors.border,
              },
              hairlineStyle,
            ]}
          />
        </View>
      ) : null}

      {scroll ? (
        <Animated.ScrollView
          onScroll={onScroll}
          scrollEventThrottle={16}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{
            paddingHorizontal: spacing.lg,
            paddingTop: title ? spacing.md : (topInset ? insets.top : 0) + spacing.lg,
            paddingBottom: bottomPadding,
          }}
          refreshControl={
            onRefresh ? (
              <RefreshControl
                refreshing={Boolean(refreshing)}
                onRefresh={onRefresh}
                tintColor={colors.textMuted}
                colors={[colors.primary]}
                progressBackgroundColor={colors.surface}
              />
            ) : undefined
          }
        >
          {content}
        </Animated.ScrollView>
      ) : (
        <View
          style={{
            flex: 1,
            paddingHorizontal: spacing.lg,
            paddingTop: title ? spacing.md : (topInset ? insets.top : 0) + spacing.lg,
            paddingBottom: bottomPadding,
          }}
        >
          {content}
        </View>
      )}
    </View>
  );
}

/** Small caps section label used between blocks of content. */
export function SectionHeader({ title, action }: { title: string; action?: ReactNode }) {
  const { spacing } = useTheme();

  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginTop: spacing.sm,
      }}
    >
      <Heading>{title}</Heading>
      {action}
    </View>
  );
}

export function Row({
  children,
  style,
  gap,
}: {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  gap?: number;
}) {
  return (
    <View
      style={[
        { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap },
        style,
      ]}
    >
      {children}
    </View>
  );
}
