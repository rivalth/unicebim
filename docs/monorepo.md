# Monorepo & Mobil Mimarisi

Bu doküman, deponun monorepoya dönüşümünü ve mobil uygulamanın web API'sine nasıl
bağlandığını anlatır.

## Yerleşim

```
apps/
  web/                 Next.js 16 (App Router) — UI + /api/* REST uçları
  mobile/              Expo SDK 54 + expo-router — web API'sini tüketir
packages/
  shared/              zod şemaları, domain tipleri, saf yardımcılar
  api-client/          Web API'si için tipli HTTP istemcisi
docs/                  supabase.sql, openapi.yaml, strateji dokümanları
scripts/               Depo geneli yardımcı scriptler (husky, supabase types)
```

Araçlar: **Yarn workspaces** (tek lockfile) + **Turborepo** (görev orkestrasyonu).
Mobil paketin bağımlılıkları `nohoist: ["@unicebim/mobile/**"]` ile
`apps/mobile/node_modules` altında tutulur; böylece React Native / Expo paketleri
web uygulamasının bağımlılık ağacına karışmaz ve Metro çözümlemesi öngörülebilir
kalır. React sürümü ise iki uygulamada da aynıdır — bkz. Sürüm uyumu.

## Ortak paketler

`packages/shared` iş kurallarının tek kaynağıdır:

- `schemas/*` — zod şemaları (işlem, cüzdan, abonelik, ödeme, sabit gider, profil, rapor, auth)
- `categories.ts` — gelir/gider kategorileri
- `money.ts`, `date.ts`, `month.ts`, `number.ts`, `summary.ts` — saf yardımcılar
- `types/*` — domain tipleri ve uç nokta yanıt tipleri

Web tarafındaki eski yollar (`@/features/*/schemas`, `@/lib/month`, …) korunur;
bu dosyalar artık `@unicebim/shared`'dan re-export eden ince kabuklardır. Böylece
mevcut importlar bozulmadan tek kaynak sağlanır.

`packages/api-client` her uç nokta için tipli bir metot sunar (`UnicebimApiClient`),
hataları `ApiError` / `NetworkError` olarak normalize eder ve her istekten önce
erişim token'ını tazeler.

## Kimlik doğrulama: iki mod, tek API

| İstemci | Kimlik | CSRF |
| --- | --- | --- |
| Web UI | Supabase SSR oturum çerezleri | Same-origin kontrolü zorunlu |
| Mobil | `Authorization: Bearer <supabase access token>` | Muaf |

`apps/web/src/lib/supabase/server.ts` içindeki `createSupabaseServerClient()`
isteğin `Authorization` başlığına bakar:

- Bearer varsa: çerez okumayan/yazmayan, `global.headers.Authorization` ile
  yapılandırılmış bir istemci döner. RLS token'ın sahibi olarak çalışır.
- Bearer yoksa: mevcut çerez tabanlı istemci döner.

`getCachedUser()` bearer varsa token'ı Supabase'e doğrulatır. Tüm servis katmanı
bu iki fonksiyonu kullandığı için her uç nokta iki modda da çalışır.

CSRF muafiyetinin gerekçesi: tarayıcı `Authorization` başlığını kendiliğinden
eklemez, dolayısıyla üçüncü taraf bir sitenin binebileceği bir kimlik yoktur.
Çerez tabanlı isteklerde katı same-origin kontrolü aynen sürer
(`apps/web/src/lib/http/api-guards.ts`).

CORS: `/api/*` için `Access-Control-Allow-Origin: *` verilir. `Allow-Credentials`
hiçbir zaman set edilmediği için tarayıcılar bu isteklerde çerez göndermez.

## API yüzeyi

| Uç nokta | Metotlar |
| --- | --- |
| `/api/health` | GET (public) |
| `/api/me` | GET |
| `/api/dashboard` | GET |
| `/api/transactions` | GET, POST |
| `/api/transactions/{id}` | PATCH, DELETE |
| `/api/wallets` | GET, POST |
| `/api/wallets/{id}` | GET, PATCH, DELETE |
| `/api/wallets/transfer` | POST |
| `/api/subscriptions` | GET, POST |
| `/api/subscriptions/{id}` | PATCH, DELETE |
| `/api/payments` | GET, POST |
| `/api/payments/{id}` | PATCH (ödendi işaretleme dahil), DELETE |
| `/api/fixed-expenses` | GET, POST |
| `/api/fixed-expenses/{id}` | PATCH, DELETE |
| `/api/profile` | GET, PATCH (bütçe ayarları) |
| `/api/profile/details` | PATCH (ad, avatar) |
| `/api/reports` | POST |

Ayrıntılar için [openapi.yaml](openapi.yaml).

Web UI'nin mutasyonları hâlâ Server Actions üzerinden gider; REST uçları bunların
yanında yaşar ve aynı servis katmanını çağırır. Cüzdanlar arası transfer gibi
kuralların ikiye ayrılmaması için mantık `apps/web/src/services/*` içine taşındı;
hem action hem route aynı fonksiyonu çağırır.

## Mobil uygulama

- `app/` — expo-router rotaları: `(auth)` (giriş/kayıt), `(tabs)` (pano, işlemler,
  cüzdanlar, daha fazla) ve tekil ekranlar (abonelikler, ödemeler, sabit giderler,
  raporlar, profil).
- `src/lib/supabase.ts` — **sadece** kimlik doğrulama için Supabase SDK. Oturum,
  parçalara bölünerek Expo SecureStore'da (cihaz keychain'i) saklanır; SecureStore'un
  2 KB sınırı bu şekilde aşılır.
- `src/lib/api.ts` — `@unicebim/api-client` örneği. 401 alınırsa oturum kapatılır ve
  router kullanıcıyı giriş ekranına döndürür.
- `src/hooks/api.ts` — TanStack Query sorgu/mutasyon kancaları; para hareketi yaratan
  her mutasyon pano, işlem ve cüzdan sorgularını tazeler.
- Formlar `packages/shared` şemalarıyla doğrulanır, yani web ile bire bir aynı kurallar.

### Arayüz sistemi

- `src/theme` — tek palet (açık/koyu), aralık/yarıçap/tipografi ölçekleri, gölge
  yardımcıları, hareket sabitleri (`motion`) ve kategori ikon/renk eşlemesi.
  Ekranlarda ham renk veya piksel değeri kullanılmaz.
- **Renk**: marka mavisi `#0057E8` (unicebim logosundan). Gradyan kullanılmaz;
  vurgulu yüzeyler (`HeroCard`) ve birincil butonlar düz marka rengidir.
  Kategori ikonları kendi renklerini korur.
- `src/components/ui` — `Screen` (küçülen büyük başlık, pull-to-refresh, floating
  tab bar'a göre alt boşluk), `Sheet`, `Card`/`GradientCard`, `Button`,
  `TextField`, `Segmented`, `Chip`, `DonutChart`, `ProgressBar`, `AnimatedMoney`,
  `Skeleton` ve durum bileşenleri.
- **Sheet'ler** `@gorhom/bottom-sheet` üzerine kurulu: sürükleyerek boyutlandırma
  (iki snap noktası), aşağı sürükleyip kapatma, karartılmış arka plan, klavye
  takibi ve sadece safe-area kadar alt boşluk. Kök düzendeki
  `BottomSheetModalProvider` sayesinde tab bar'ın da üstünde açılırlar.
- **Sekmeler** `@react-navigation/material-top-tabs` ile kurulur
  (`tabBarPosition="bottom"`), böylece dört ana ekran arasında yatay **swipe**
  çalışır. Bar'ın kendisi `src/components/tab-bar.tsx`: içerik üzerinde yüzen,
  blur'lu, seçili sekmeye yaylanan pill — altta ölü boşluk bırakmaz.
- Bar'ın ortasında, hafifçe yukarı taşan **+** düğmesi uygulamanın birincil
  aksiyonudur (yeni işlem). Sheet'i `app/(tabs)/_layout.tsx` tutar, böylece hangi
  sekmede olursan ol aynı davranır.
- Detay ekranları (`app/(tabs)/more/*`) `more` sekmesinin altındaki bir Stack'te
  yaşar. Bu sayede içeri girildiğinde alt bar görünmeye devam eder; geri
  navigasyonu `Screen`'in kendi geri düğmesiyle yapılır (`onBack`). Stack'in
  yatay geri hareketi kapalıdır, çünkü yatay swipe sekme geçişine aittir.
- Giriş animasyonu tek bir yerden gelir (`entrance(index)`): ~200 ms fade + 8 px
  kayma, en fazla dört öğe için kademe. Zıplama/yaylanma yok — içerik belirir,
  gösteri yapmaz.
- Dokunmatik geri bildirim `PressableScale` + `expo-haptics` üzerinden tek yerden
  yönetilir; işlem satırları sola kaydırılarak silinir.

### Ortam değişkenleri

`apps/mobile/.env` (bkz. `.env.example`):

```
EXPO_PUBLIC_API_URL=http://192.168.1.20:3000
EXPO_PUBLIC_SUPABASE_URL=https://<proje>.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=<anon key>
```

Fiziksel cihazda `localhost` telefonun kendisini gösterir; bilgisayarın LAN IP'sini
kullanın. Anon key tasarımı gereği geneldir; servis rolü anahtarı **asla** mobil
uygulamaya konulmaz.

### Sürüm uyumu

`apps/mobile/package.json` içindeki Expo paketleri SDK 54 hedefiyle yazıldı ve
`npx expo-doctor` 18/18 geçiyor. Sürümleri Expo'nun beklediğiyle hizalamak için:

```bash
cd apps/mobile && npx expo install --fix
```

### React sürümü tüm depoda 19.1.0

`react-native` 0.81 kendi `react-native-renderer`'ını paketin içinde taşır ve bu
renderer React 19.1.0'a derlenmiştir. React ile renderer **birebir aynı** sürüm
olmak zorundadır; farklıysa uygulama açılışta şu hatayla düşer:

```
Incompatible React versions: The "react" and "react-native-renderer" packages
must have the exact same version.
```

RN'in `peerDependencies` alanı `^19.1.0` yazsa da caret burada yanıltıcıdır —
19.2.x çalışmaz. Bu yüzden:

- `apps/mobile` ve `apps/web` ikisi de `react`/`react-dom` 19.1.0 kullanır
  (Next 16 peer aralığı `^19.0.0`, sorun çıkarmaz).
- Kök `package.json` içindeki `resolutions` alanı geçişli kopyaları da sabitler.
  Aksi hâlde yarn, `@react-navigation/core → use-sync-external-store` altına
  ikinci bir React yerleştiriyor ve Metro paketine iki React giriyordu
  ("Invalid hook call", ardından "No QueryClient set" gibi türev hatalar).

React'i yükseltirken üç yeri birlikte güncelleyin ve `npx expo-doctor` ile
`yarn workspace @unicebim/mobile expo export` çalıştırın.

Native derleme (`ios/`, `android/`) depoda tutulmaz; gerektiğinde
`yarn workspace @unicebim/mobile prebuild` veya EAS Build kullanılır.

## Tasarım dili

Web ve mobil aynı tasarım kararlarını paylaşır:

- **Marka mavisi `#0057E8`** (logodan). Web'de `--primary` token'ı, mobilde
  `colors.brand`. Gradyan yok; vurgulu yüzeyler düz renktir.
- **Kategori renkleri** `packages/shared/src/categories.ts` içindeki
  `CATEGORY_COLORS`'tan gelir; ikonlar platforma özgüdür (lucide / Ionicons).
- Web tarafında ortak parçalar: `components/ui/hero-card.tsx`,
  `stat-card.tsx`, `page-header.tsx`, `category-badge.tsx` — mobildeki
  `HeroCard`/`StatCard`/`Screen` karşılıkları.
- Alt navigasyon her iki tarafta da içerik üzerinde yüzen bir pill'dir ve
  birincil aksiyon (**+**) ortada, bardan hafifçe yukarıda durur.

## Onboarding

Kayıt sonrası ilk girişte kullanıcı rehberli kuruluma alınır:
hoş geldin → aylık bütçe (+ yemek fiyatı) → ilk cüzdan → özet.

- Adım metinleri ve öneri değerleri `packages/shared/src/onboarding.ts` içinde;
  iki platform aynı akışı anlatır.
- "Tamamlandı" bilgisi **türetilir** (`needsOnboarding`): bütçe hedefi ya da en az
  bir cüzdan varsa kurulum bitmiş sayılır. Böylece şema değişikliği gerekmez.
- "Şimdilik atla" kararı web'de httpOnly çerezde
  (`unicebim_onboarding_skipped`), mobilde AsyncStorage'da tutulur.
- `/api/me` yanıtı `walletCount` ve `needsOnboarding` alanlarını döner; mobil
  yönlendirme bunu kullanır, web sunucu tarafında aynı kontrolü yapar.

## Yeni uç nokta eklerken

1. `packages/shared/src/schemas` içine (gerekiyorsa) şemayı ekle.
2. `apps/web/src/app/api/...` altında route'u yaz; `guardApiRequest` ile kimlik +
   CSRF kontrolünü uygula, iş mantığını `services/` katmanında tut.
3. `packages/api-client/src/client.ts` içine metodu ekle.
4. `docs/openapi.yaml` dosyasını güncelle (drift testi bunu kontrol eder).
5. Mobil tarafta `src/hooks/api.ts` içine kancayı ekle.
