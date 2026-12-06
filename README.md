# UniCebim (Üniversite Bütçe Takipçisi)

UniCebim, üniversite öğrencilerinin bütçelerini kolayca yönetebilmeleri, harcamalarını takip edebilmeleri ve finansal durumlarını analiz edebilmeleri için tasarlanmış modern bir bütçe uygulamasıdır. Proje bir monorepodur: Next.js web uygulaması ve web API'sini tüketen Expo mobil uygulaması aynı depoda, ortak paketleri paylaşarak yaşar.

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Next.js](https://img.shields.io/badge/Next.js-16-black)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue)](https://www.typescriptlang.org/)
[![Supabase](https://img.shields.io/badge/Supabase-Auth%20%26%20DB-green)](https://supabase.com/)

## 🚀 Özellikler

- **Akıllı Bakiye Yönetimi**: Mevcut bakiyenizi farklı cüzdanlar (Nakit, Banka, vb.) üzerinden takip edin.
- **Yemekhane Endeksi**: Bakiyenizin kaç okul yemeğine karşılık geldiğini anında görün.
- **Harca & Takip Et**: Gelir ve giderlerinizi kategorize ederek kaydedin.
- **Gelecek Ödemeler**: Kira, yurt ücreti veya faturalar gibi gelecek ödemelerinizi planlayın.
- **Abonelik Takibi**: Netflix, Spotify gibi düzenli ödemelerinizi tek yerden yönetin.
- **Görsel Analizler**: Harcama trendlerinizi ve kategori dağılımlarınızı grafiklerle inceleyin.
- **Sosyal Skor**: Finansal alışkanlıklarınıza göre sosyal skorunuzu takip edin.
- **Dışa Aktarma**: Verilerinizi CSV veya Excel formatında yedekleyin.

## 🗂 Monorepo Yapısı

```
apps/
  web/            Next.js 16 uygulaması + /api/* REST uçları
  mobile/         Expo (React Native) uygulaması, web API'sine bağlanır
packages/
  shared/         Ortak zod şemaları, domain tipleri, saf yardımcılar
  api-client/     Web API'si için tipli HTTP istemcisi (mobil kullanır)
docs/             Şema, OpenAPI, strateji dokümanları
```

Kökteki komutlar Turborepo üzerinden tüm workspace'lerde çalışır:

| Komut | Ne yapar |
| --- | --- |
| `yarn dev` | Web + mobil geliştirme sunucuları |
| `yarn dev:web` / `yarn dev:mobile` | Tek uygulama |
| `yarn build` | Web derlemesi |
| `yarn lint` / `yarn typecheck` / `yarn test:run` | Tüm workspace'ler |

## 🛠 Teknoloji Yığını

- **Web**: Next.js 16 (App Router), React 19, Tailwind CSS, shadcn/ui, Recharts
- **Mobil**: Expo SDK 54, expo-router, React Native, TanStack Query
- **Ortak**: TypeScript, Zod şemaları (`packages/shared`)
- **State Management**: Zustand (web), TanStack Query (mobil)
- **Backend & Auth**: Supabase (PostgreSQL + Auth + Storage)
- **Test**: Vitest + Testing Library
- **Monorepo**: Yarn workspaces + Turborepo

## 📦 Kurulum

Projeyi yerel ortamınızda çalıştırmak için aşağıdaki adımları izleyin:

1.  **Depoyu kopyalayın**:
    ```bash
    git clone https://github.com/rivalth/unicebim.git
    cd unicebim
    ```

2.  **Bağımlılıkları yükleyin**:
    ```bash
    yarn
    ```

3.  **Çevresel Değişkenleri Yapılandırın**:
    ```bash
    cp apps/web/env.example apps/web/.env.local
    cp apps/mobile/.env.example apps/mobile/.env
    ```
    Web tarafına Supabase URL + anon key girin. Mobil tarafta ayrıca `EXPO_PUBLIC_API_URL`
    değerini web uygulamasının adresine ayarlayın (fiziksel cihazda `localhost` yerine
    bilgisayarınızın LAN IP'si, örn. `http://192.168.1.20:3000`).

4.  **Veritabanı Kurulumu**:
    `docs/supabase.sql` dosyasındaki SQL komutlarını Supabase SQL Editor üzerinden çalıştırın.

5.  **Geliştirme Sunucularını Başlatın**:
    ```bash
    yarn dev:web      # http://localhost:3000
    yarn dev:mobile   # Expo Dev Server (Expo Go veya dev build ile aç)
    ```

Tarayıcınızda `http://localhost:3000` adresine giderek web uygulamasını kullanmaya başlayabilirsiniz.
Mobil uygulama, giriş için Supabase SDK'sını kullanır ve tüm veri isteklerini
`Authorization: Bearer <access token>` başlığıyla web API'sine yapar.

## 📄 Dokümantasyon

Daha fazla detay için `docs` klasörünü inceleyebilirsiniz:
- [Veritabanı Şeması](docs/supabase.sql)
- [API Dokümantasyonu (OpenAPI)](docs/openapi.yaml)
- [Monorepo & Mobil Mimarisi](docs/monorepo.md)
- [Pazarlama & Büyüme Planı](docs/marketing-plan.md)
- [Hukuki Uyumluluk Rehberi](docs/legal-compliance.md)
- [Mağaza Listeleme Metinleri](docs/store-listing.md)
- [Zaman Dilimi Stratejisi](docs/timezone-strategy.md)

## 🤝 Katkıda Bulunma

Katkılarınızı bekliyoruz! Lütfen önce [CONTRIBUTING.md](CONTRIBUTING.md) dosyasını inceleyin.

## 🛡 Lisans

Bu proje **MIT Lisansı** ile lisanslanmıştır. Detaylar için [LICENSE](LICENSE) dosyasına bakabilirsiniz.

---
*Geliştiren: [Can](https://github.com/rivalth)*
