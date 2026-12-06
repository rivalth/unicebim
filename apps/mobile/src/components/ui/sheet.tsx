import { useCallback, useEffect, useMemo, useRef, type ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  BottomSheetBackdrop,
  BottomSheetFooter,
  BottomSheetModal,
  BottomSheetScrollView,
  type BottomSheetBackdropProps,
  type BottomSheetFooterProps,
} from "@gorhom/bottom-sheet";

import { IconButton } from "@/components/ui/button";
import { Heading, Muted } from "@/components/ui/text";
import { haptics } from "@/lib/haptics";
import { useTheme } from "@/theme";

export type SheetProps = {
  visible: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  children: ReactNode;
  /**
   * Resize stops, smallest first. The sheet opens at the first one and can be
   * dragged up to the others; dragging below the first one dismisses it.
   */
  snapPoints?: (string | number)[];
  /** Pinned to the bottom of the sheet, above the safe area (submit buttons). */
  footer?: ReactNode;
};

/**
 * App-wide bottom sheet: drag to resize between snap points, drag down to
 * dismiss, dimmed backdrop, keyboard-aware, and no dead space at the bottom —
 * the only padding under the content is the device's safe area.
 *
 * Rendered through the modal provider in the root layout, so it always sits
 * above the floating tab bar.
 */
export function Sheet({
  visible,
  onClose,
  title,
  subtitle,
  children,
  snapPoints,
  footer,
}: SheetProps) {
  const sheetRef = useRef<BottomSheetModal>(null);
  const insets = useSafeAreaInsets();
  const { colors, radius, spacing, shadow } = useTheme();

  const points = useMemo(() => snapPoints ?? ["62%", "92%"], [snapPoints]);

  useEffect(() => {
    if (visible) {
      sheetRef.current?.present();
    } else {
      sheetRef.current?.dismiss();
    }
  }, [visible]);

  const renderBackdrop = useCallback(
    (props: BottomSheetBackdropProps) => (
      <BottomSheetBackdrop
        {...props}
        appearsOnIndex={0}
        disappearsOnIndex={-1}
        pressBehavior="close"
        opacity={0.55}
      />
    ),
    [],
  );

  const renderFooter = useCallback(
    (props: BottomSheetFooterProps) =>
      footer ? (
        <BottomSheetFooter {...props} bottomInset={0}>
          <View
            style={{
              paddingHorizontal: spacing.lg,
              paddingTop: spacing.md,
              paddingBottom: insets.bottom > 0 ? insets.bottom : spacing.lg,
              borderTopWidth: StyleSheet.hairlineWidth,
              borderTopColor: colors.border,
              backgroundColor: colors.surface,
              gap: spacing.sm,
            }}
          >
            {footer}
          </View>
        </BottomSheetFooter>
      ) : null,
    [colors.border, colors.surface, footer, insets.bottom, spacing.lg, spacing.md, spacing.sm],
  );

  return (
    <BottomSheetModal
      ref={sheetRef}
      snapPoints={points}
      enableDynamicSizing={false}
      enablePanDownToClose
      onDismiss={() => {
        if (visible) onClose();
      }}
      keyboardBehavior="interactive"
      keyboardBlurBehavior="restore"
      android_keyboardInputMode="adjustResize"
      backdropComponent={renderBackdrop}
      footerComponent={footer ? renderFooter : undefined}
      handleComponent={SheetHandle}
      backgroundStyle={[
        {
          backgroundColor: colors.surface,
          borderTopLeftRadius: radius.xl,
          borderTopRightRadius: radius.xl,
        },
        shadow("lg"),
      ]}
    >
      {title ? (
        <View
          style={{
            flexDirection: "row",
            alignItems: "flex-start",
            justifyContent: "space-between",
            gap: spacing.md,
            paddingHorizontal: spacing.lg,
            paddingBottom: spacing.md,
            borderBottomWidth: StyleSheet.hairlineWidth,
            borderBottomColor: colors.border,
          }}
        >
          <View style={{ flex: 1, gap: 2 }}>
            <Heading>{title}</Heading>
            {subtitle ? <Muted>{subtitle}</Muted> : null}
          </View>
          <IconButton
            icon="close"
            accessibilityLabel="Kapat"
            onPress={() => {
              haptics.tap();
              sheetRef.current?.dismiss();
            }}
          />
        </View>
      ) : null}

      <BottomSheetScrollView
        contentContainerStyle={{
          padding: spacing.lg,
          paddingBottom: footer ? spacing.xxl * 2 : insets.bottom + spacing.lg,
          gap: spacing.lg,
        }}
        keyboardShouldPersistTaps="handled"
      >
        {children}
      </BottomSheetScrollView>
    </BottomSheetModal>
  );
}

function SheetHandle() {
  const { colors, spacing } = useTheme();

  return (
    <View style={{ paddingTop: spacing.sm + 2, paddingBottom: spacing.md, alignItems: "center" }}>
      <View style={{ width: 40, height: 5, borderRadius: 3, backgroundColor: colors.borderStrong }} />
    </View>
  );
}
