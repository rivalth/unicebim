import { StyleSheet, View } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import ReanimatedSwipeable from "react-native-gesture-handler/ReanimatedSwipeable";
import Animated, {
  LinearTransition,
  useAnimatedStyle,
  type SharedValue,
} from "react-native-reanimated";
import { formatTRY, type Transaction } from "@unicebim/shared";

import { entrance } from "@/components/ui/card";
import { CategoryBadge } from "@/components/ui/chip";
import { PressableScale } from "@/components/ui/pressable-scale";
import { Body, Caption, Text } from "@/components/ui/text";
import { haptics } from "@/lib/haptics";
import { useTheme } from "@/theme";

const WEEKDAYS = ["Paz", "Pzt", "Sal", "Çar", "Per", "Cum", "Cmt"];

function formatDay(iso: string): string {
  const date = new Date(iso);
  if (!Number.isFinite(date.getTime())) return iso.slice(0, 10);
  return `${WEEKDAYS[date.getUTCDay()]} · ${String(date.getUTCDate()).padStart(2, "0")}.${String(
    date.getUTCMonth() + 1,
  ).padStart(2, "0")}`;
}

/**
 * One transaction. Swipe left to reveal delete — the standard mobile gesture,
 * so the row stays clean and tapping still opens the editor.
 */
export function TransactionRow({
  transaction,
  index = 0,
  onPress,
  onDelete,
}: {
  transaction: Transaction;
  index?: number;
  onPress: () => void;
  onDelete: () => void;
}) {
  const { colors, radius, spacing } = useTheme();
  const isIncome = transaction.type === "income";

  return (
    <Animated.View
      entering={entrance(index)}
      layout={LinearTransition.springify().damping(20)}
    >
      <ReanimatedSwipeable
        friction={2}
        rightThreshold={44}
        overshootRight={false}
        renderRightActions={(_progress, translation) => (
          <DeleteAction
            translation={translation}
            onPress={() => {
              haptics.warning();
              onDelete();
            }}
          />
        )}
      >
        <PressableScale onPress={onPress} scaleTo={0.985}>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: spacing.md,
              backgroundColor: colors.surface,
              borderRadius: radius.lg,
              borderWidth: StyleSheet.hairlineWidth,
              borderColor: colors.border,
              padding: spacing.md,
            }}
          >
            <CategoryBadge category={transaction.category} />

            <View style={{ flex: 1, gap: 2 }}>
              <Body numberOfLines={1} style={{ fontWeight: "600" }}>
                {transaction.description || transaction.category}
              </Body>
              <Caption tone="faint">
                {transaction.category} · {formatDay(transaction.date)}
              </Caption>
            </View>

            <Text
              variant="body"
              tone={isIncome ? "income" : "default"}
              tabular
              style={{ fontWeight: "700" }}
            >
              {isIncome ? "+" : "−"}
              {formatTRY(transaction.amount)}
            </Text>
          </View>
        </PressableScale>
      </ReanimatedSwipeable>
    </Animated.View>
  );
}

function DeleteAction({
  translation,
  onPress,
}: {
  translation: SharedValue<number>;
  onPress: () => void;
}) {
  const { colors, radius, spacing } = useTheme();

  const style = useAnimatedStyle(() => ({
    transform: [{ scale: Math.min(1, Math.abs(translation.value) / 72) }],
  }));

  return (
    <View style={{ justifyContent: "center", paddingLeft: spacing.sm }}>
      <PressableScale onPress={onPress} haptic="none" accessibilityLabel="İşlemi sil">
        <Animated.View
          style={[
            {
              width: 60,
              height: "100%",
              minHeight: 60,
              borderRadius: radius.lg,
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: colors.expenseSoft,
            },
            style,
          ]}
        >
          <Ionicons name="trash" size={20} color={colors.expense} />
        </Animated.View>
      </PressableScale>
    </View>
  );
}
