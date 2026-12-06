import { Stack } from "expo-router";

import { useTheme } from "@/theme";

/**
 * Detail screens live inside the "more" tab rather than next to the tab
 * navigator, so the floating tab bar stays visible while you drill down and
 * back navigation is handled by this stack.
 *
 * Headers are off: every screen draws its own via `<Screen title onBack />`.
 * The swipe-back gesture is disabled because the tab navigator already owns
 * horizontal swipes.
 */
export default function MoreLayout() {
  const { colors } = useTheme();

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        gestureEnabled: false,
        contentStyle: { backgroundColor: colors.background },
        animation: "slide_from_right",
      }}
    />
  );
}
