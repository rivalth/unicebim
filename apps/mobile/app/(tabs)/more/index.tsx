import { Alert, View } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useRouter, type Href } from "expo-router";
import Animated from "react-native-reanimated";

import {
  entrance,
  Body,
  Button,
  Caption,
  Card,
  Muted,
  PressableScale,
  Row,
  Screen,
  Skeleton,
  Text,
} from "@/components/ui";
import { useMe } from "@/hooks/api";
import { toUserMessage } from "@/lib/api";
import { useAuth } from "@/providers/auth-provider";
import { useTheme } from "@/theme";

type MenuItem = {
  href: Href;
  title: string;
  description: string;
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
};

export default function MoreScreen() {
  const router = useRouter();
  const { signOut } = useAuth();
  const { colors, spacing, radius } = useTheme();
  const me = useMe();

  const items: MenuItem[] = [
    {
      href: "/(tabs)/more/subscriptions",
      title: "Abonelikler",
      description: "Yinelenen ödemelerini yönet",
      icon: "repeat",
      color: colors.accent,
    },
    {
      href: "/(tabs)/more/payments",
      title: "Yaklaşan ödemeler",
      description: "Vadesi gelenleri takip et",
      icon: "alarm",
      color: colors.warning,
    },
    {
      href: "/(tabs)/more/fixed-expenses",
      title: "Sabit giderler",
      description: "Kira, fatura, ulaşım",
      icon: "home",
      color: colors.primary,
    },
    {
      href: "/(tabs)/more/reports",
      title: "Raporlar",
      description: "Dönemsel özet çıkar",
      icon: "bar-chart",
      color: colors.income,
    },
    {
      href: "/(tabs)/more/profile",
      title: "Profil ve bütçe",
      description: "Hedef bütçe, yemek fiyatı",
      icon: "person",
      color: colors.expense,
    },
    {
      href: "/(tabs)/more/yasal",
      title: "Yasal",
      description: "Gizlilik, KVKK, kullanım şartları",
      icon: "shield-checkmark",
      color: colors.textMuted,
    },
  ];

  const name = me.data?.profile?.full_name ?? me.data?.user.email ?? null;
  const initials = (name ?? "?")
    .split(" ")
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");

  async function onSignOut() {
    Alert.alert("Çıkış yap", "Oturumun kapatılacak.", [
      { text: "Vazgeç", style: "cancel" },
      {
        text: "Çıkış yap",
        style: "destructive",
        onPress: async () => {
          try {
            await signOut();
          } catch (error) {
            Alert.alert("Çıkış yapılamadı", toUserMessage(error));
          }
        },
      },
    ]);
  }

  return (
    <Screen title="Daha fazla" withTabBar refreshing={me.isRefetching} onRefresh={() => me.refetch()}>
      <Card index={0} onPress={() => router.push("/(tabs)/more/profile")}>
        <Row gap={spacing.md}>
          <View
            style={{
              width: 52,
              height: 52,
              borderRadius: 26,
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: colors.primarySoft,
            }}
          >
            <Text variant="heading" tone="primary">
              {initials || "?"}
            </Text>
          </View>

          <View style={{ flex: 1, gap: 2 }}>
            {me.isPending ? (
              <>
                <Skeleton width="60%" height={16} />
                <Skeleton width="40%" height={12} />
              </>
            ) : (
              <>
                <Body style={{ fontWeight: "700" }} numberOfLines={1}>
                  {me.data?.profile?.full_name ?? "Profilini tamamla"}
                </Body>
                <Muted numberOfLines={1}>{me.data?.user.email ?? "—"}</Muted>
              </>
            )}
          </View>

          <Ionicons name="chevron-forward" size={18} color={colors.textFaint} />
        </Row>
      </Card>

      <View style={{ gap: spacing.sm }}>
        {items.map((item, index) => (
          <Animated.View
            key={String(item.href)}
            entering={entrance(index + 1)}
          >
            <PressableScale
              onPress={() => router.push(item.href)}
              scaleTo={0.98}
              accessibilityLabel={item.title}
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: spacing.md,
                backgroundColor: colors.surface,
                borderRadius: radius.lg,
                padding: spacing.md,
              }}
            >
              <View
                style={{
                  width: 42,
                  height: 42,
                  borderRadius: 21,
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor: `${item.color}1F`,
                }}
              >
                <Ionicons name={item.icon} size={20} color={item.color} />
              </View>

              <View style={{ flex: 1, gap: 1 }}>
                <Body style={{ fontWeight: "600" }}>{item.title}</Body>
                <Caption tone="faint">{item.description}</Caption>
              </View>

              <Ionicons name="chevron-forward" size={18} color={colors.textFaint} />
            </PressableScale>
          </Animated.View>
        ))}
      </View>

      <Button label="Çıkış yap" variant="ghost" icon="log-out-outline" onPress={onSignOut} />

      <Caption tone="faint" align="center">
        unicebim · öğrenci bütçe takipçisi
      </Caption>
    </Screen>
  );
}
