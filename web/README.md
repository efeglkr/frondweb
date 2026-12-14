# MUHİT | Şehir Atlası

**Bir işletme açmak veya ev aramak için şehrin hangi bölgelerinden başlamalıyım?**

MUHİT, bu soruyu henüz bir mahalle seçmeden araştırmayı sağlar. Kullanıcı bir il seçer ve ihtiyacını Türkçe anlatır. Uygulama, önerilen bölgeleri haritada gösterir ve her önerinin arkasındaki çevre, ulaşım ve rekabet verilerini açıklar. Girişimciler ayrıca kendi maliyetleriyle günlük kaç siparişte başa baş noktasına ulaşacaklarını hesaplayabilir.

[**Çalıştırılabilir ZIP’i indir**](https://github.com/efeglkr/frondweb/raw/refs/heads/web/muhit-mobil/Muhit.zip) · [Örnek analiz](#örnek-analiz) · [Finansal simülasyon](#finansal-simülasyon) · [Teknik yapı](#teknik-yapı)

## İlk çalıştırma

ZIP’in tamamını aynı klasöre çıkarın. Güncel bir tarayıcı yeterlidir.

| Açılacak dosya | Ne sunar? |
| --- | --- |
| **`Baslat.html`** | Doğrudan analiz uygulamasını açar. İl seçimi, bölge önerileri, harita ve finansal simülasyon buradadır. |
| **`Muhit.html`** | Projenin çıkış noktasını sekiz bölümlük bir şehir turuyla anlatır. **Web’de dene** düğmesi analiz uygulamasına geçer. |

Bölge analizi, harita ve ilanlar internet bağlantısı gerektirir. Sunum, finansal simülasyon ve ayrı ilçe karşılaştırma ekranı çevrimdışı çalışır.

## Örnek analiz

> Hastaneye yakın çiçekçi açmak istiyorum.

1. **Girişimci** sekmesinde **İzmir** ilini ve **800 m** analiz yarıçapını seçin.
2. **Çiçekçi** örneğine, ardından **Analiz et** düğmesine basın. İlçe seçmeden il genelindeki önerileri görebilirsiniz.
3. İlk iki bölgenin **Neden burası?** ve **Detaylı rekabet analizi** bölümlerini karşılaştırın. Hastaneye yakınlık ve rakip sayısı aynı bölgeyi mi öne çıkarıyor?
4. **Haritada göster** ile bir bölgeye yaklaşın. **Tüm bölgeleri göster** ile önerileri yeniden birlikte görün.

![İzmir Körfezi çevresinde önerilen üç bölge ve analiz yarıçapları](docs/izmir.png)

*İzmir’deki örnek sorguda servis 489 çevreyi inceledi ve ilk sırada Murat Reis’i önerdi. Numaralar öneri sırasını, çemberler seçilen yarıçapı gösterir. Veri güncellendikçe sıralama değişebilir.*

### Aynı şehirde farklı ihtiyaçlar

| Kullanım | Denenecek örnek | İncelenecek sonuç |
| --- | --- | --- |
| Girişimci | Üniversiteye yakın kafe açmak istiyorum. Aylık kiram en fazla 30 bin TL olsun. | Rakipler, ulaşım, eşleşen ilanlar ve ruhsat için kontrol edilecek koşullar |
| Aile ve yaşam | Okula ve parka yakın kiralık ev arıyorum. | Okul, park, günlük ihtiyaçlar ve toplu taşıma erişimi |
| Sektör karşılaştır | Kafe ve fırın seçin. | Her sektörün ilk önerisi, uygunluk puanı, rakip sayısı ve arz açığı endeksi |

Uygulamada **81 il**, **43 sektör** ve **400, 800 veya 1.500 metre** yarıçap seçenekleri bulunur. Sektör karşılaştırmasında her iş kolu ayrı sorgulanır. İki kart farklı mahalleleri gösterebilir.

## Finansal simülasyon

**Bir konum uygun görünse bile işletme giderlerini karşılayabilir mi?** Simülasyon bu soruyu kullanıcının satış varsayımlarıyla inceler. Harita puanı satış tahminine dönüştürülmez.

**Simülasyon → Örnek değerleri doldur** seçeneğiyle aylık 90.000 ₺ sabit gider, sipariş başına 75 ₺ katkı, 26 çalışma günü ve günde 60 sipariş üzerinden hesaplama yapılır. Katkı payı, satış fiyatından siparişe ait değişken maliyetlerin çıkarılmasıyla bulunur.

**Günlük başa baş noktası** = 90.000 ÷ (75 × 26) ≈ 46,15 → **47 sipariş**

| Senaryo | Günlük sipariş | Sabit giderler sonrası aylık tutar |
| --- | ---: | ---: |
| %20 düşük satış | 48 | 3.600 ₺ |
| Temel senaryo | 60 | 27.000 ₺ |
| %20 yüksek satış | 72 | 50.400 ₺ |

Örnekte satışlar %20 düştüğünde günlük sipariş sayısı başa baş eşiğinin yalnızca bir sipariş üzerinde kalır. **Tahmini günlük sipariş** değerini **46** yapıp **Simülasyonu çalıştır** düğmesine yeniden basın. Temel senaryoda aylık **300 ₺ açık** oluşur. Bu tutarlar yalnızca girilen giderleri kapsar.

## Sonuçları yorumlarken

- **Uygunluk puanı** bölgeleri karşılaştırmaya yardımcı olur. Yüksek puan veya az sayıda kayıtlı rakip, müşteri talebini tek başına kanıtlamaz.
- **Mesafeler** kuş uçuşudur. Rekabet analizindeki mesafe halkaları iç içe geçtiği için rakip sayıları toplanmaz.
- **Kısmi veri** uyarısı görüldüğünde saha kontrolü özellikle önemlidir. İlanın güncelliğini kaynağından, ruhsat koşullarını ilgili kurumdan doğrulayın.

## Teknik yapı

| Bileşen | Görevi |
| --- | --- |
| [Şehir Atlası](src/main.js) | Vite ve Three.js ile etkileşimli sunum. WebGL 2 kullanılamadığında önceden hazırlanmış görselleri kullanır. |
| [Web uygulaması](public/web/index.html) ve [uygulama mantığı](public/web/app.js) | Formları yönetir, MUHİT servisini çağırır, sonuç kartlarını oluşturur ve finansal hesapları tarayıcıda yapar. |
| [Leaflet](public/web/leaflet-LICENSE.txt) ve Esri World Topographic Map | Önerileri, rakipleri, ilanları ve analiz çemberlerini haritada gösterir. |
| [Çevrimdışı karşılaştırma](public/web/ilceler.html) | [Türkiye API](https://turkiyeapi.dev/api/v1/provinces) verilerinin yerel kopyasıyla iki ilçenin nüfusunu, yoğunluğunu ve maliyet senaryolarını karşılaştırır. |

**Veri akışı ve gizlilik.** Bölge analizi sırasında seçilen il, profil, yarıçap, varsa sektör ve yazılan metin MUHİT servisinin `POST /v3/analyze` uç noktasına gönderilir. Metne kişisel bilgi eklemeyin. Bölge sıralamasını harici servis hesaplar. Web arayüzü, servisin döndürdüğü gerekçeleri, veri tarihini ve kaynak bağlantılarını gösterir. Finansal formdaki tutarlar bu isteğe dahil edilmez.

### Kaynak koddan çalıştırma

Node.js 22.12 veya daha yeni bir LTS sürümü önerilir. Depo kökünden başlayın.

```sh
cd web
npm ci
npm run dev
```

Terminalde gösterilen yerel adresi açın. Sunum ana sayfada, analiz uygulaması ise `/web/index.html` yolundadır.

- `npm run build` yayımlanabilir statik dosyaları `dist/` altında oluşturur.
- `npm run preview` son derlemeyi yerel olarak sunar.
- `npm run offline` sunum için `Muhit.html` dosyasını üretir. **Web’de dene** bağlantısının çalışması için `public/` klasörünü dosyanın yanında tutun.

[Sunumun teknik ayrıntıları, klavye kontrolleri ve lisanslar](docs/sunum.md)
