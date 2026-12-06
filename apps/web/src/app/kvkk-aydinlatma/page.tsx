import Link from "next/link";

import {
  Callout,
  LegalPage,
  LegalSection,
  LegalTable,
  List,
  P,
} from "@/components/legal/legal-page";
import { DATA_CONTROLLER, PROCESSORS } from "@/content/legal";
import { generateMetadata as generateSeoMetadata } from "@/lib/seo/metadata";

export const metadata = generateSeoMetadata({
  title: "KVKK Aydınlatma Metni",
  description:
    "6698 sayılı Kişisel Verilerin Korunması Kanunu'nun 10. maddesi kapsamında UniCebim aydınlatma metni: işlenen veriler, amaçlar, hukuki sebepler, aktarım ve haklarınız.",
  path: "/kvkk-aydinlatma",
});

/**
 * KVKK m.10 requires five specific disclosures, and the Communiqué requires
 * them to be given separately from consent. This page carries exactly those
 * five, in order, plus the m.11 rights it must reference.
 */
export default function KvkkDisclosurePage() {
  return (
    <LegalPage
      title="KVKK Aydınlatma Metni"
      description="6698 sayılı Kişisel Verilerin Korunması Kanunu'nun 10. maddesi ve Aydınlatma Yükümlülüğünün Yerine Getirilmesinde Uyulacak Usul ve Esaslar Hakkında Tebliğ uyarınca hazırlanmıştır."
    >
      <LegalSection id="veri-sorumlusu" title="1. Veri sorumlusunun kimliği">
        <P>
          Kişisel verileriniz, veri sorumlusu sıfatıyla aşağıda kimlik ve iletişim bilgileri yer
          alan kişi tarafından, bu metinde açıklanan kapsamda işlenmektedir.
        </P>
        <LegalTable
          head={["Bilgi", "İçerik"]}
          rows={[
            ["Veri sorumlusu", DATA_CONTROLLER.name],
            ["Sıfatı", DATA_CONTROLLER.legalForm],
            ["Adres", DATA_CONTROLLER.address],
            ["E-posta", DATA_CONTROLLER.email],
            ["KVKK başvuruları", DATA_CONTROLLER.privacyEmail],
            ["İnternet sitesi", DATA_CONTROLLER.website],
          ]}
        />
        <P>
          Bu metinde &quot;UniCebim&quot;, &quot;biz&quot; veya &quot;Hizmet&quot; ifadeleri
          unicebim.com adresinde sunulan web uygulamasını ve UniCebim mobil uygulamasını ifade eder.
        </P>
      </LegalSection>

      <LegalSection id="islenen-veriler" title="2. İşlenen kişisel verileriniz">
        <P>
          Yalnızca hizmetin çalışması için gereken verileri işleriz. Banka hesabınıza bağlanmaz,
          hesap numarası, kart bilgisi veya bankacılık şifresi istemeyiz.
        </P>

        <LegalTable
          head={["Veri kategorisi", "İçerik"]}
          rows={[
            [
              "Kimlik ve iletişim",
              "Ad soyad (isteğe bağlı), e-posta adresi, profil fotoğrafı (isteğe bağlı olarak yüklerseniz)",
            ],
            [
              "Finansal kayıtlar",
              "Kendi girdiğiniz gelir ve gider kayıtları, tutar, kategori, tarih, açıklama, cüzdan adı ve bakiyesi, sabit giderler, abonelikler, yaklaşan ödemeler, aylık bütçe hedefi, yemek fiyatı, sonraki gelir tarihi",
            ],
            [
              "İşlem güvenliği",
              "Giriş kayıtları, IP adresi, oturum ve kimlik doğrulama bilgileri, hız sınırlama kayıtları",
            ],
            [
              "Teknik kayıtlar",
              "Hata ve çökme kayıtları, cihaz/tarayıcı türü, uygulama sürümü",
            ],
            [
              "Banka ekstresi (geçici)",
              "İçe aktarma özelliğini kullanırsanız yüklediğiniz dosyadaki işlem satırları. Dosya işlendikten sonra saklanmaz; yalnızca onayladığınız işlemler kaydedilir.",
            ],
          ]}
        />

        <Callout title="Özel nitelikli veri işlemiyoruz">
          Sağlık, din, ırk, biyometrik veri gibi KVKK m.6 kapsamındaki özel nitelikli kişisel
          verileri toplamayız. Bu tür bilgileri işlem açıklaması gibi serbest metin alanlarına
          yazmamanızı öneririz.
        </Callout>
      </LegalSection>

      <LegalSection id="amaclar" title="3. Kişisel verilerin işlenme amaçları">
        <List
          items={[
            "Hesabınızın oluşturulması, kimliğinizin doğrulanması ve oturumunuzun sürdürülmesi",
            "Bütçe takibi hizmetinin sunulması: girdiğiniz kayıtların saklanması, özetlenmesi ve size gösterilmesi",
            "Harcanabilir bakiye, günlük limit, yemekhane endeksi ve raporların hesaplanması",
            "Yaklaşan ödeme ve gelir günü hatırlatmalarının gönderilmesi",
            "Hizmetin güvenliğinin sağlanması, kötüye kullanım ve yetkisiz erişimin önlenmesi",
            "Hataların tespiti, giderilmesi ve hizmetin iyileştirilmesi",
            "Talebiniz hâlinde destek sağlanması ve başvurularınızın yanıtlanması",
            "Hukuki yükümlülüklerin yerine getirilmesi ve yetkili kurum taleplerinin karşılanması",
            "Açık rızanız varsa: ürün duyuruları ve tanıtım içeren ticari elektronik ileti gönderilmesi",
          ]}
        />
      </LegalSection>

      <LegalSection id="hukuki-sebep" title="4. Toplama yöntemi ve hukuki sebebi">
        <P>
          Kişisel verileriniz; web sitesi ve mobil uygulama üzerinden, doğrudan sizin tarafınızdan
          girilen bilgiler ve otomatik yollarla (oturum, güvenlik ve hata kayıtları) elektronik
          ortamda toplanır.
        </P>

        <LegalTable
          head={["İşleme faaliyeti", "Hukuki sebep (KVKK m.5)"]}
          rows={[
            [
              "Hesap oluşturma, giriş, hizmetin sunulması",
              "Bir sözleşmenin kurulması veya ifasıyla doğrudan doğruya ilgili olması (m.5/2-c)",
            ],
            [
              "Güvenlik kayıtları, kötüye kullanımın önlenmesi",
              "Veri sorumlusunun meşru menfaatleri (m.5/2-f)",
            ],
            [
              "Hata ve çökme kayıtları, hizmetin iyileştirilmesi",
              "Veri sorumlusunun meşru menfaatleri (m.5/2-f)",
            ],
            [
              "Yasal saklama ve yetkili kurum taleplerinin karşılanması",
              "Hukuki yükümlülüğün yerine getirilmesi (m.5/2-ç)",
            ],
            [
              "Tanıtım içeren ticari elektronik iletiler",
              "Açık rıza (m.5/1) — dilediğiniz an geri alabilirsiniz",
            ],
          ]}
        />
      </LegalSection>

      <LegalSection id="aktarim" title="5. Kişisel verilerin aktarımı">
        <P>
          Verilerinizi satmayız, reklam amacıyla üçüncü taraflarla paylaşmayız. Hizmeti
          çalıştırabilmek için yalnızca aşağıdaki hizmet sağlayıcıları kullanırız. Bu sağlayıcılar
          verileri yalnızca bizim talimatımızla ve belirtilen amaçla işler.
        </P>

        <LegalTable
          head={["Alıcı", "Amaç", "Bulunduğu ülke"]}
          rows={PROCESSORS.map((processor) => [
            <a
              key={processor.name}
              href={processor.privacyUrl}
              target="_blank"
              rel="noreferrer"
              className="underline underline-offset-4"
            >
              {processor.name}
            </a>,
            processor.optional ? `${processor.purpose} (kullanıldığında)` : processor.purpose,
            processor.location,
          ])}
        />

        <P>
          Ayrıca, hukuken zorunlu olduğu hâllerde yetkili kamu kurum ve kuruluşlarına, talebin
          hukuki dayanağı ve kapsamıyla sınırlı olarak aktarım yapılabilir.
        </P>

        <Callout title="Yurt dışına aktarım">
          Veritabanı ve kimlik doğrulama altyapısı Birleşik Krallık (Londra) bölgesinde, diğer
          hizmet sağlayıcılar ABD ve Avrupa Birliği&apos;nde çalışmaktadır. Bu nedenle kişisel
          verileriniz KVKK m.9 kapsamında yurt dışına aktarılmaktadır. Aktarım, Kanun&apos;un
          öngördüğü uygun güvenceler (standart sözleşme) ve/veya açık rızanız kapsamında yapılır.
        </Callout>
      </LegalSection>

      <LegalSection id="saklama" title="6. Saklama süresi">
        <List
          items={[
            "Hesap ve finansal kayıtlarınız, hesabınız açık kaldığı sürece saklanır.",
            "Hesabınızı sildiğinizde kayıtlarınız veritabanından kalıcı olarak silinir; yedeklerdeki kopyalar en geç 30 gün içinde döngüden çıkar.",
            "Güvenlik ve hata kayıtları en fazla 90 gün saklanır.",
            "Hukuki yükümlülük gerektiriyorsa ilgili veri, yükümlülük süresince sınırlı biçimde saklanabilir.",
          ]}
        />
        <P>
          Hesabınızı{" "}
          <Link href="/hesap-silme" className="underline underline-offset-4">
            hesap silme sayfasından
          </Link>{" "}
          veya uygulama içindeki profil ekranından dilediğiniz an silebilirsiniz.
        </P>
      </LegalSection>

      <LegalSection id="haklar" title="7. KVKK m.11 kapsamındaki haklarınız">
        <P>Veri sorumlusuna başvurarak aşağıdaki haklarınızı kullanabilirsiniz:</P>
        <List
          items={[
            "Kişisel verilerinizin işlenip işlenmediğini öğrenme",
            "Kişisel verileriniz işlenmişse buna ilişkin bilgi talep etme",
            "Kişisel verilerinizin işlenme amacını ve bunların amacına uygun kullanılıp kullanılmadığını öğrenme",
            "Yurt içinde veya yurt dışında kişisel verilerinizin aktarıldığı üçüncü kişileri bilme",
            "Kişisel verilerinizin eksik veya yanlış işlenmiş olması hâlinde bunların düzeltilmesini isteme",
            "Kişisel verilerinizin silinmesini veya yok edilmesini isteme",
            "Düzeltme, silme veya yok etme işlemlerinin verilerin aktarıldığı üçüncü kişilere bildirilmesini isteme",
            "İşlenen verilerin münhasıran otomatik sistemler vasıtasıyla analiz edilmesi suretiyle aleyhinize bir sonucun ortaya çıkmasına itiraz etme",
            "Kişisel verilerinizin kanuna aykırı olarak işlenmesi sebebiyle zarara uğramanız hâlinde zararın giderilmesini talep etme",
          ]}
        />
        <P>
          Başvurunuzu nasıl yapacağınız ve hangi bilgileri iletmeniz gerektiği{" "}
          <Link href="/kvkk-basvuru" className="underline underline-offset-4">
            KVKK başvuru sayfasında
          </Link>{" "}
          açıklanmıştır. Başvurular en geç 30 gün içinde sonuçlandırılır.
        </P>
      </LegalSection>

      <LegalSection id="degisiklik" title="8. Değişiklikler">
        <P>
          Bu aydınlatma metni, hizmette veya mevzuatta değişiklik olduğunda güncellenir. Güncel
          sürüm her zaman bu sayfada yayımlanır; esaslı değişikliklerde uygulama içinde veya
          e-posta ile ayrıca bilgilendirme yapılır.
        </P>
      </LegalSection>
    </LegalPage>
  );
}
