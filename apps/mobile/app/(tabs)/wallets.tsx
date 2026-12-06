import { useEffect, useState } from "react";
import { Alert, View } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import Animated, { LinearTransition } from "react-native-reanimated";
import { createWalletSchema, formatTRY, toLocalYmd, type Wallet } from "@unicebim/shared";

import {
  AnimatedMoney,
  Body,
  entrance,
  Button,
  Caption,
  Card,
  Chip,
  EmptyState,
  ErrorState,
  HeroCard,
  IconButton,
  Label,
  Muted,
  PressableScale,
  Row,
  Screen,
  ScreenSkeleton,
  SectionHeader,
  Sheet,
  Text,
  TextField,
} from "@/components/ui";
import {
  useCreateWallet,
  useDeleteWallet,
  useTransferBetweenWallets,
  useUpdateWallet,
  useWallets,
} from "@/hooks/api";
import { toUserMessage } from "@/lib/api";
import { haptics } from "@/lib/haptics";
import { useTheme } from "@/theme";

export default function WalletsScreen() {
  const { colors, spacing } = useTheme();
  const wallets = useWallets();
  const updateWallet = useUpdateWallet();
  const deleteWallet = useDeleteWallet();

  const [createVisible, setCreateVisible] = useState(false);
  const [transferVisible, setTransferVisible] = useState(false);

  const list = wallets.data?.wallets ?? [];
  const total = list.reduce((sum, wallet) => sum + wallet.balance, 0);

  function confirmDelete(wallet: Wallet) {
    Alert.alert("Cüzdanı sil", `${wallet.name} silinecek. Bakiyesi sıfır olmalı.`, [
      { text: "Vazgeç", style: "cancel" },
      {
        text: "Sil",
        style: "destructive",
        onPress: async () => {
          try {
            await deleteWallet.mutateAsync(wallet.id);
            haptics.success();
          } catch (error) {
            haptics.error();
            Alert.alert("Silinemedi", toUserMessage(error));
          }
        },
      },
    ]);
  }

  async function makeDefault(wallet: Wallet) {
    try {
      await updateWallet.mutateAsync({ id: wallet.id, input: { isDefault: true } });
      haptics.success();
    } catch (error) {
      Alert.alert("Güncellenemedi", toUserMessage(error));
    }
  }

  return (
    <>
      <Screen
        title="Cüzdanlar"
        subtitle={`${list.length} cüzdan`}
        withTabBar
        action={
          <IconButton
            icon="add"
            tone="primary"
            accessibilityLabel="Cüzdan ekle"
            onPress={() => setCreateVisible(true)}
          />
        }
        refreshing={wallets.isRefetching}
        onRefresh={() => wallets.refetch()}
      >
        {wallets.isPending ? <ScreenSkeleton rows={3} /> : null}

        {wallets.isError ? (
          <ErrorState message={toUserMessage(wallets.error)} onRetry={() => wallets.refetch()} />
        ) : null}

        {wallets.data ? (
          <>
            <HeroCard index={0}>
              <Label tone="onColor" style={{ opacity: 0.85 }}>
                TOPLAM BAKİYE
              </Label>
              <AnimatedMoney value={total} variant="display" tone="onColor" />
              <Row>
                <Caption tone="onColor" style={{ opacity: 0.8 }}>
                  Tüm cüzdanlar
                </Caption>
                {list.length >= 2 ? (
                  <PressableScale
                    onPress={() => setTransferVisible(true)}
                    scaleTo={0.94}
                    accessibilityLabel="Transfer"
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 6,
                      backgroundColor: "rgba(255,255,255,0.2)",
                      paddingHorizontal: spacing.md,
                      paddingVertical: 6,
                      borderRadius: 999,
                    }}
                  >
                    <Ionicons name="swap-horizontal" size={14} color="#FFFFFF" />
                    <Caption tone="onColor">Transfer</Caption>
                  </PressableScale>
                ) : null}
              </Row>
            </HeroCard>

            {list.length === 0 ? (
              <EmptyState
                icon="wallet-outline"
                title="Henüz cüzdan yok"
                description="Nakit, banka veya kart için ayrı cüzdanlar oluştur."
                actionLabel="Cüzdan ekle"
                onAction={() => setCreateVisible(true)}
              />
            ) : (
              <>
                <SectionHeader title="Cüzdanların" />
                {list.map((wallet, index) => (
                  <Animated.View
                    key={wallet.id}
                    layout={LinearTransition.springify().damping(20)}
                    entering={entrance(index)}
                  >
                    <WalletCard
                      wallet={wallet}
                      tint={colors.walletTints[index % colors.walletTints.length]}
                      onMakeDefault={() => makeDefault(wallet)}
                      onDelete={() => confirmDelete(wallet)}
                    />
                  </Animated.View>
                ))}
              </>
            )}

            <Card index={list.length + 1}>
              <Row>
                <View style={{ flex: 1, gap: 2 }}>
                  <Body style={{ fontWeight: "600" }}>Bakiye nasıl hesaplanır?</Body>
                  <Muted>
                    Cüzdan bakiyesi, o cüzdana bağlı gelir ve giderlerden türetilir.
                  </Muted>
                </View>
                <Ionicons name="information-circle-outline" size={22} color={colors.textFaint} />
              </Row>
            </Card>
          </>
        ) : null}
      </Screen>

      <CreateWalletSheet visible={createVisible} onClose={() => setCreateVisible(false)} />
      <TransferSheet
        visible={transferVisible}
        wallets={list}
        onClose={() => setTransferVisible(false)}
      />
    </>
  );
}

function WalletCard({
  wallet,
  tint,
  onMakeDefault,
  onDelete,
}: {
  wallet: Wallet;
  tint: string;
  onMakeDefault: () => void;
  onDelete: () => void;
}) {
  const { spacing } = useTheme();

  return (
    <HeroCard color={tint} style={{ padding: spacing.lg }}>
      <Row>
        <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.sm, flex: 1 }}>
          <View
            style={{
              width: 36,
              height: 36,
              borderRadius: 18,
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: "rgba(255,255,255,0.2)",
            }}
          >
            <Ionicons name="card" size={18} color="#FFFFFF" />
          </View>
          <View style={{ flex: 1 }}>
            <Text variant="heading" tone="onColor" numberOfLines={1}>
              {wallet.name}
            </Text>
            {wallet.is_default ? (
              <Caption tone="onColor" style={{ opacity: 0.8 }}>
                Varsayılan
              </Caption>
            ) : null}
          </View>
        </View>

        <IconButton icon="trash-outline" accessibilityLabel="Cüzdanı sil" onPress={onDelete} />
      </Row>

      <Text variant="title" tone="onColor" tabular>
        {formatTRY(wallet.balance)}
      </Text>

      {!wallet.is_default ? (
        <PressableScale
          onPress={onMakeDefault}
          scaleTo={0.96}
          accessibilityLabel="Varsayılan yap"
          style={{
            alignSelf: "flex-start",
            flexDirection: "row",
            alignItems: "center",
            gap: 6,
            backgroundColor: "rgba(255,255,255,0.18)",
            paddingHorizontal: spacing.md,
            paddingVertical: 6,
            borderRadius: 999,
          }}
        >
          <Ionicons name="star-outline" size={13} color="#FFFFFF" />
          <Caption tone="onColor">Varsayılan yap</Caption>
        </PressableScale>
      ) : null}
    </HeroCard>
  );
}

function CreateWalletSheet({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const createWallet = useCreateWallet();
  const [name, setName] = useState("");
  const [balance, setBalance] = useState("");
  const [isDefault, setIsDefault] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!visible) return;
    setName("");
    setBalance("");
    setIsDefault(false);
    setError(null);
  }, [visible]);

  async function onSubmit() {
    setError(null);
    const parsed = createWalletSchema.safeParse({ name, balance: balance || 0, isDefault });

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Alanları kontrol et.");
      haptics.error();
      return;
    }

    try {
      await createWallet.mutateAsync(parsed.data);
      haptics.success();
      onClose();
    } catch (mutationError) {
      haptics.error();
      setError(toUserMessage(mutationError));
    }
  }

  return (
    <Sheet
      visible={visible}
      onClose={onClose}
      title="Yeni cüzdan"
      subtitle="Nakit, banka hesabı veya kart"
      snapPoints={["58%", "90%"]}
      footer={
        <>
          {error ? <Caption tone="expense">{error}</Caption> : null}
          <Button label="Cüzdanı ekle" icon="add" onPress={onSubmit} loading={createWallet.isPending} size="lg" />
        </>
      }
    >
      <TextField
        label="Cüzdan adı"
        inSheet
        value={name}
        onChangeText={setName}
        placeholder="Nakit"
        icon="wallet-outline"
      />
      <TextField
        label="Başlangıç bakiyesi"
        inSheet
        value={balance}
        onChangeText={setBalance}
        keyboardType="decimal-pad"
        placeholder="0"
        prefix="₺"
      />
      <Chip
        label="Varsayılan cüzdan yap"
        icon="star"
        active={isDefault}
        onPress={() => setIsDefault((value) => !value)}
      />
    </Sheet>
  );
}

function TransferSheet({
  visible,
  wallets,
  onClose,
}: {
  visible: boolean;
  wallets: Wallet[];
  onClose: () => void;
}) {
  const { colors, spacing } = useTheme();
  const transfer = useTransferBetweenWallets();

  const [fromWalletId, setFromWalletId] = useState<string | null>(null);
  const [toWalletId, setToWalletId] = useState<string | null>(null);
  const [amount, setAmount] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!visible) return;
    setFromWalletId(wallets.find((wallet) => wallet.is_default)?.id ?? wallets[0]?.id ?? null);
    setToWalletId(null);
    setAmount("");
    setError(null);
  }, [visible, wallets]);

  const source = wallets.find((wallet) => wallet.id === fromWalletId) ?? null;

  async function onSubmit() {
    setError(null);

    if (!fromWalletId || !toWalletId) {
      setError("Kaynak ve hedef cüzdanı seç.");
      return;
    }

    const parsedAmount = Number(amount.replace(",", "."));
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setError("Tutar 0'dan büyük olmalı.");
      return;
    }

    try {
      await transfer.mutateAsync({
        fromWalletId,
        toWalletId,
        amount: parsedAmount,
        date: toLocalYmd(),
      });
      haptics.success();
      onClose();
    } catch (mutationError) {
      haptics.error();
      setError(toUserMessage(mutationError));
    }
  }

  return (
    <Sheet
      visible={visible}
      onClose={onClose}
      title="Transfer"
      subtitle="Cüzdanlar arasında para taşı"
      snapPoints={["66%", "92%"]}
      footer={
        <>
          {error ? <Caption tone="expense">{error}</Caption> : null}
          <Button
            label="Transferi yap"
            icon="swap-horizontal"
            onPress={onSubmit}
            loading={transfer.isPending}
            size="lg"
          />
        </>
      }
    >
      <View style={{ gap: spacing.sm }}>
        <Label tone="muted">Kaynak</Label>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.sm }}>
          {wallets.map((wallet) => (
            <Chip
              key={`from-${wallet.id}`}
              label={`${wallet.name} · ${formatTRY(wallet.balance)}`}
              active={fromWalletId === wallet.id}
              onPress={() => {
                setFromWalletId(wallet.id);
                if (toWalletId === wallet.id) setToWalletId(null);
              }}
            />
          ))}
        </View>
      </View>

      <View style={{ alignItems: "center" }}>
        <Ionicons name="arrow-down" size={20} color={colors.textFaint} />
      </View>

      <View style={{ gap: spacing.sm }}>
        <Label tone="muted">Hedef</Label>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.sm }}>
          {wallets
            .filter((wallet) => wallet.id !== fromWalletId)
            .map((wallet) => (
              <Chip
                key={`to-${wallet.id}`}
                label={wallet.name}
                active={toWalletId === wallet.id}
                onPress={() => setToWalletId(wallet.id)}
              />
            ))}
        </View>
      </View>

      <TextField
        label="Tutar"
        inSheet
        value={amount}
        onChangeText={setAmount}
        keyboardType="decimal-pad"
        placeholder="0"
        prefix="₺"
      />

      {source ? <Muted>Kullanılabilir bakiye: {formatTRY(source.balance)}</Muted> : null}
    </Sheet>
  );
}
