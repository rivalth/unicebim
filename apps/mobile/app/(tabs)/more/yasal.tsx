import { Alert, Linking, View } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useRouter } from "expo-router";

import { Body, Caption, Card, Muted, PressableScale, Row, Screen } from "@/components/ui";
import { LEGAL_LINKS, legalUrl } from "@/lib/legal";
import { useTheme } from "@/theme";

/**
 * Legal hub. The documents themselves live on the web so there is one version
 * of each text; this screen is the in-app entry point the stores ask for.
 */
export default function LegalScreen() {
  const router = useRouter();
  const { colors, spacing, radius } = useTheme();

  async function open(path: string) {
    const url = legalUrl(path);
    const supported = await Linking.canOpenURL(url);

    if (!supported) {
      Alert.alert("Bağlantı açılamadı", url);
      return;
    }

    await Linking.openURL(url);
  }

  return (
    <Screen title="Yasal" subtitle="Belgeler ve haklarınız" onBack={() => router.back()} withTabBar>
      <Card index={0}>
        <Muted>
          Belgeler web sitesinde tutulur, böylece her zaman güncel sürümü görürsün. Bağlantılar
          tarayıcıda açılır.
        </Muted>
      </Card>

      <View style={{ gap: spacing.sm }}>
        {LEGAL_LINKS.map((link, index) => (
          <PressableScale
            key={link.path}
            onPress={() => open(link.path)}
            scaleTo={0.98}
            accessibilityLabel={link.label}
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
                width: 40,
                height: 40,
                borderRadius: 20,
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: colors.primarySoft,
              }}
            >
              <Ionicons
                name={link.icon as keyof typeof Ionicons.glyphMap}
                size={18}
                color={colors.primary}
              />
            </View>

            <Body style={{ flex: 1, fontWeight: "600" }}>{link.label}</Body>
            <Ionicons name="open-outline" size={16} color={colors.textFaint} />
            {index === -1 ? null : null}
          </PressableScale>
        ))}
      </View>

      <Card index={1}>
        <Row>
          <Body style={{ fontWeight: "600", flex: 1 }}>Hesabını silmek</Body>
          <Ionicons name="trash-outline" size={18} color={colors.textFaint} />
        </Row>
        <Muted>
          Hesabını ve tüm kayıtlarını Profil ekranından kalıcı olarak silebilirsin. İşlem geri
          alınamaz.
        </Muted>
        <PressableScale
          onPress={() => router.push("/(tabs)/more/profile")}
          scaleTo={0.98}
          accessibilityLabel="Profil ekranına git"
          style={{
            alignSelf: "flex-start",
            paddingVertical: spacing.sm,
            paddingHorizontal: spacing.md,
            borderRadius: radius.full,
            backgroundColor: colors.surfaceMuted,
          }}
        >
          <Caption tone="primary">Profil ekranına git</Caption>
        </PressableScale>
      </Card>

      <Caption tone="faint" align="center">
        Bu hizmet yatırım veya finansal danışmanlık değildir; yalnızca bilgilendirme amaçlıdır.
      </Caption>

      <View style={{ height: spacing.xl }} />
    </Screen>
  );
}
