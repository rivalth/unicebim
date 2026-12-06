import AsyncStorage from "@react-native-async-storage/async-storage";

/**
 * Whether the guided setup has already been shown on this device.
 *
 * Completion itself is derived from the account data (`needsOnboarding` on
 * `/api/me`); this flag only stops the router from re-opening the flow for
 * someone who chose to skip it.
 */
const KEY = "unicebim.onboarding.seen";

export async function hasSeenOnboarding(): Promise<boolean> {
  try {
    return (await AsyncStorage.getItem(KEY)) === "1";
  } catch {
    // A storage failure must never block the app; just show the flow again.
    return false;
  }
}

export async function markOnboardingSeen(): Promise<void> {
  try {
    await AsyncStorage.setItem(KEY, "1");
  } catch {
    // Ignore: worst case the user sees the intro once more.
  }
}
