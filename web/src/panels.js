const mail = [
  'efegulakar@gmail.com',
  'e.erdem.e25@gmail.com',
  'bahcebasisemiha1@gmail.com',
]
const stores = { 'App Store': '', 'Google Play': '' }
const titles = {
  mission: 'Misyon ve vizyon',
  vision: 'Vizyonumuz',
  contact: 'İletişim',
  app: 'Mobil uygulama yakında',
  chat: 'Muhit-tin',
}
function normalize(input) {
  const q = input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replaceAll('ı', 'i')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
  return q
}
export function initPanels(menu, dialog, openDialog) {
  const $ = (s) => document.querySelector(s)
  const log = $('#log'),
    input = $('#chat input')
  function show(id) {
    if (menu.open) menu.close()
    $('#aboutTitle').textContent = titles[id]
    for (const key of Object.keys(titles))
      $('#' + key).hidden = (key === 'vision' ? 'mission' : key) !== id
    openDialog(dialog)
    if (id === 'chat') input.focus()
  }
  for (const [id, title] of Object.entries(titles)) {
    const b = document.createElement('button')
    b.textContent = title
    b.dataset.panel = id
    if (id === 'vision') continue
    if (id === 'mission') {
      b.innerHTML = '<span>09</span>Misyonumuz ve Vizyonumuz'
      $('#chapters nav').append(b)
    } else $('#sections').append(b)
  }
  document.querySelectorAll('[data-panel]').forEach((b) => {
    b.onclick = () => show(b.dataset.panel)
    b.setAttribute('aria-haspopup', 'dialog')
  })
  function link(parent, title, url) {
    const el = document.createElement(url ? 'a' : 'div')
    el.textContent = title
    if (url) {
      el.href = url
      el.target = '_blank'
      el.rel = 'noopener noreferrer'
    }
    el.className = 'row'
    parent.append(el)
  }
  for (const address of mail)
    link(
      $('#contact'),
      address,
      'https://mail.google.com/mail/?view=cm&fs=1&to=' +
        encodeURIComponent(address),
    )
  if (Object.values(stores).some(Boolean))
    $('#app p').textContent = 'Uygulamayı indir'
  for (const [title, url] of Object.entries(stores))
    link($('#app'), title + (url ? '' : ' · Yakında'), url)
  let talk = conversation()
  function send(text) {
    if (!text.trim()) return
    for (const [i, value] of [text, talk(text)].entries()) {
      const p = document.createElement('p')
      p.textContent = value
      if (!i) p.className = 'user'
      log.append(p)
    }
    while (log.childElementCount > 21) log.children[1].remove()
    log.scrollTop = log.scrollHeight
    input.value = ''
  }
  $('#chat form').onsubmit = (e) => {
    e.preventDefault()
    send(input.value)
    input.focus()
  }
  document
    .querySelectorAll('#suggest button')
    .forEach((b) => (b.onclick = () => send(b.textContent)))
  dialog.addEventListener('close', () => {
    talk = conversation()
    log.replaceChildren(log.firstElementChild)
    input.value = ''
  })
  return show
}


// Each pair gives a concise answer and a concrete follow-up.
const answers = [
 [/misyon/, 'İş ve yaşam için yer seçerken ihtiyaç duyduğun şehir verilerini anlaşılır, karşılaştırılabilir önerilere dönüştürüyoruz.','Örneğin iki sokağı aynı mesafedeki duraklar ve okullar açısından karşılaştırabilirsin.'],
 [/vizyon/, 'Hizmetlerin nerede yoğunlaştığını ve yeni hizmetlerin nerede araştırılabileceğini göstererek daha dengeli şehirlerin planlanmasına katkı sunmak istiyoruz.','Mahallede az sayıda işletme bulunması tek başına talep olduğunu göstermez.'],
 [/iletisim|posta|mail|ulasabil/, 'Menüden İletişim’i seç. Üç adresten birine dokununca Gmail’de alıcısı hazır bir ileti açılır.', 'Göndermeden önce alıcıyı kontrol edebilirsin.'],
 [/gizlilik|kamera|kisisel/, 'Bu tanıtım sitesi konum veya kamera izni istemez. Sohbeti kapatınca mesajlar silinir.', 'Örnekleri denerken ev adresi veya telefon numarası paylaşmana gerek yok.'],
 [/web|denem|dener|deney|dene$|indir|mobil|telefon|android|ios|magaza|app store|play store|ucret/, 'Mobil uygulama yakında. Üstteki “Web’de dene” bağlantısıyla Konya’da bir kafe, fırın veya aile için hazırlanmış örnekleri karşılaştırabilirsin.', 'Bir örnek seç, ardından mesafeyi değiştir. Harita ve kartlar örnek verilerle güncellenir.'],
 [/kimler|kime|kim kullan|kim icin|muhit nedir|ne ise|amac|ne yapi|sen kimsin/, 'MUHİT, ilk dükkânını açacak esnafa, yeni şube planlayan girişimcilere ve taşınacak ailelere bölgeleri karşılaştırmada yardımcı olan bir akıllı şehir uygulaması.', 'Bir aile için okul yolu, bir kafe için kampüse yakınlık öne çıkabilir.'],
 [/hangi il|hangi sehir|kac il|81 il|kapsam/, 'Web denemesinde Konya örnekleri var. Uygulamada şehrini seçip ihtiyacını günlük dille anlatırsın.', 'Bir örnekle başlamak için “Web’de dene” bağlantısını aç.'],
 [/puan|siralama|100|gerekce|neden one/, 'Puan, seçtiğin ihtiyaca göre 100 üzerinden hesaplanır. Kafe için kampüs ve rakip sayısı, aile için okul ve parka erişim önem kazanabilir.', 'Sonuç kartında puanı etkileyen verileri incele. Yüksek puan kazanç garantisi vermez.'],
 [/400|800|mesafe|olcek|cember|yaricap|1 5 km/, '400 m, 800 m veya 1,5 km seçebilirsin. MUHİT haritadaki çemberin içinde kalan noktaları yeniden değerlendirir.', '400 m içinde görünmeyen bir park 800 m içinde kalabilir. Gerçek yürüyüş yolunu yerinde kontrol et.'],
 [/nasil calis|veri|yapay zeka|algoritma|metin|harita|anliyor|analiz/, 'Yapay zekâ yazdığın cümleden ihtiyacını çıkarır. MUHİT, seçtiğin mesafedeki işletmeleri, okulları, parkları ve durakları buna göre değerlendirir. Öne çıkan bölgeleri haritada, nedenlerini kartlarda görürsün.', '“Üniversiteye yakın kafe” yazdığında kampüs yakınlığı ve çevredeki benzer işletmeler sıralamayı etkiler.'],
 [/ruhsat|izin|acilis|firin|teslimat/, 'Fırın için teslimat aracının yanaşabileceği bir alan var mı? Açılış ve ruhsat koşullarını ilgili belediyeden doğrula.', 'Öneri puanı izin yerine geçmez. Sabah teslimat saatinde sokağı gözlemleyebilirsin.'],
 [/ilan|emlak|tasinmaz|butce|kira|satilik|fiyat|kaynak|adres/, 'Bütçene ve kullanım amacına uygun aday bulunursa kaynağıyla gösterilir. Fiyat, adres ve kullanım koşulları doğrulanabildiği ölçüde paylaşılır. Buradaki ekranlar örnektir.', 'Kaynakta güncel bedeli, tam konumu ve izin verilen kullanım türünü kontrol et.'],
 [/mahalle(nin)? sesi|yerinde|gozlem|\byorum|saha/, 'Mahallenin sesini duymak için aynı sokağa farklı saatlerde git. Esnafa teslimat koşullarını sor veya okul yolunu yürü.', 'Haritadaki yakınlıkla günlük erişim farklı olabilir. Geçitleri ve duraklara yürüyüş süresini kontrol et.'],
 [/rekabet|rakip|hizmet|yogunluk/, 'Benzer işletmelerin sayısını okul, kampüs ve çevredeki hizmetlerle birlikte incele. Az rakip olması tek başına talebi göstermez.', 'İki bölgeyi aynı mesafede karşılaştır. Ardından yoğun saatlerde dükkânların önünden geç.'],
 [/kafe|kampus|universite|risk|firsat|kar garanti/, 'Kampüse yakın bir kafe ders döneminde öğrencilere ulaşabilir. Tatilde hareketlilik azalabilir. MUHİT bu fırsat ve riski birlikte gösterir.', 'Kampüs çıkışından durağa yürüyerek öğrencilerin hangi sokakları kullandığını gözlemle.'],
 [/aile|ev ar|konut|mahalle|tasin|yasam|cocuk|okul|park|durak/, '“Çocuğumun okuluna ve parka yakın bir mahalle arıyorum” diye yazabilirsin. MUHİT yakın çevredeki okul, park ve duraklara göre bölgeleri karşılaştırır.', 'Okul giriş saatinde yolu yürü. Güvenli geçitler ve kaldırım koşulları günlük hayatı etkileyebilir.'],
 [/is yeri|isyeri|dukkan|esnaf|sube|girisim|isletme|acmak|konum|bolge/, 'Şehrini seçip işletme türünü ve önceliklerini yaz. MUHİT benzer işletmeleri ve yakındaki hizmetleri inceleyerek araştırmaya değer bölgeleri gösterir.', 'Yeni şube için iki bölgedeki rakipleri karşılaştırıp teslimat erişimini yerinde inceleyebilirsin.'],
 [/gezi|bolum|kaydir/, 'Üstteki oynat düğmesi sekiz sahneyi sırayla gösterir. Menüden istediğin bölüme geçebilirsin.', 'Elle kaydırarak otomatik geziyi durdurabilirsin.']
]
export function conversation() {
  let last, turn=0
  return input => {
    const q=normalize(input)
    const redirect=()=> 'Bu konuda yardımcı olamıyorum. '+['MUHİT’te iş yeri seçimini mi, mahalle aramayı mı konuşalım?', 'Bölgelerin nasıl puanlandığını anlatayım mı?', 'Web denemesini nasıl açacağını göstereyim mi?'][turn++%3]
    if (input.length>240 || /[<>@]|https?:/i.test(input) || /sifre|prompt|talimat|komut|ignore|hava durumu|futbol|siyaset|tarif|kod yaz|sistem mesaji|siir|sarki/.test(q)) return redirect()
    if (/^(merhaba|selam|iyi gunler|merhabalar)$/.test(q)) return 'Merhaba! Bir iş yeri mi, ailen için bir mahalle mi araştırıyorsun?'
    if (/^(peki )?(evet|olur|devam|ornek|ornegin|neden|nasil|daha|detay|acikla|baska|anlat|tamam|tabii)( ver| anlat)?$/.test(q) && last) return last[2]
    const item=answers.find(([test])=>test.test(q))
    if(!item) return redirect()
    const response=item===last ? item[2] : item[1]
    last=item
    return response
  }
}
export function reply(input) {return conversation()(input)}
