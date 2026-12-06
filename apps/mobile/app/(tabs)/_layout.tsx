import { useState } from "react";
import {
  createMaterialTopTabNavigator,
  type MaterialTopTabNavigationEventMap,
  type MaterialTopTabNavigationOptions,
} from "@react-navigation/material-top-tabs";
import type { ParamListBase, TabNavigationState } from "@react-navigation/native";
import { withLayoutContext } from "expo-router";

import { FloatingTabBar } from "@/components/tab-bar";
import { TransactionFormSheet } from "@/features/transactions/transaction-form-sheet";
import { useTheme } from "@/theme";

const { Navigator } = createMaterialTopTabNavigator();

/**
 * Bottom tabs backed by a top-tab navigator: that is what gives us horizontal
 * swiping between the four main screens while still rendering our own floating
 * bar at the bottom.
 */
const SwipeableTabs = withLayoutContext<
  MaterialTopTabNavigationOptions,
  typeof Navigator,
  TabNavigationState<ParamListBase>,
  MaterialTopTabNavigationEventMap
>(Navigator);

export default function TabsLayout() {
  const { colors } = useTheme();
  // The "+" in the middle of the bar belongs to the whole tab section, so the
  // sheet it opens lives here rather than in any single screen.
  const [addVisible, setAddVisible] = useState(false);

  return (
    <>
      <SwipeableTabs
        tabBarPosition="bottom"
        tabBar={(props) => <FloatingTabBar {...props} onCenterPress={() => setAddVisible(true)} />}
        screenOptions={{
          swipeEnabled: true,
          animationEnabled: true,
          lazy: true,
          sceneStyle: { backgroundColor: colors.background },
        }}
      >
        <SwipeableTabs.Screen name="index" options={{ title: "Pano" }} />
        <SwipeableTabs.Screen name="transactions" options={{ title: "İşlemler" }} />
        <SwipeableTabs.Screen name="wallets" options={{ title: "Cüzdanlar" }} />
        <SwipeableTabs.Screen name="more" options={{ title: "Daha fazla" }} />
      </SwipeableTabs>

      <TransactionFormSheet visible={addVisible} onClose={() => setAddVisible(false)} />
    </>
  );
}
