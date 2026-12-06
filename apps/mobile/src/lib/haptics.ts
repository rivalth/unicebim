import * as Haptics from "expo-haptics";
import { Platform } from "react-native";

/**
 * Haptics are a native-only nicety. Every call is wrapped because feedback must
 * never be able to break the action that triggered it: on web there is no
 * implementation, and a client running without the native module would
 * otherwise throw straight out of an `onPress` handler.
 */
const supported = Platform.OS === "ios" || Platform.OS === "android";

function safely(run: () => Promise<unknown>) {
  if (!supported) return;
  try {
    void run().catch(() => {});
  } catch {
    // Native module unavailable — silently skip the feedback.
  }
}

export const haptics = {
  tap() {
    safely(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light));
  },
  press() {
    safely(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium));
  },
  success() {
    safely(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success));
  },
  warning() {
    safely(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning));
  },
  error() {
    safely(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error));
  },
  select() {
    safely(() => Haptics.selectionAsync());
  },
};
