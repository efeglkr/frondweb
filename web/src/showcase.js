// Reconstructed product screens. Values belong to the supplied Konya example.
const map =
  '<div class="street"><i>1</i><i>2</i><s></s><s></s><s></s><s></s><s></s></div>'
const cardMap =
  '<div class="sheet mapbox"><b>◈　Bölge haritası</b><small>800 m</small>' +
  map +
  '<div class="legend">● Önerilen bölge　 <u>●</u> Rakip işletme<br>◆ Taşınmaz</div></div>'
function region(name) {
  return '<div class="zone">Haritada seçilen bölge<b>⌖　' + name + '</b></div>'
}
function report(first) {
  const area=first?'Selçuklu':'Şemsitebrizi'
  const score=first?'78,2':'63,4'
  return `<b>⌁　Kafe için bölge analizi</b><div class="sheet"><div class="rank">${first?'01':'02'}</div><b>${area}</b>Konya · 800 m<br><br>Uygunluk puanı　<strong>${score}/100</strong><div class="meter" style="--n:${score.replace(',','.')}%"></div>
  <div class="metrics"><div>▧<b>${first?5:9}</b>Benzer kafe</div><div>▥<b>${first?3:1}</b>Kampüs</div></div>
  <h4>Neden bu puan?</h4>${first?'Daha fazla kampüs ve daha az rakip, öğrencilere ulaşmak isteyen bir kafe için bu bölgeyi öne çıkarıyor.':'Yakında bir kampüs var. Aynı mesafede daha çok kafe bulunduğu için rekabet puanı düşürüyor.'}
  <h4>Fırsat</h4>Öğrenciler ders çıkışında uğrayabilir.<h4>Risk</h4>Tatilde yaya hareketliliği azalabilir.<h4>Yerinde incele</h4>Öğrenciler hangi çıkıştan durağa yürüyor?</div>`
}
const pages = [
 ['İhtiyacını anlat','<strong>✧</strong><h2>Nasıl bir muhit arıyorsun?</h2>Şehrini seç, günlük ihtiyaçlarını veya iş fikrini anlat.<br><br>Şehir<div class="sheet">⌖　Konya</div><b>Örnek istekler</b><div class="sheet"><b>Kafe açmak istiyorum.</b>Üniversiteye yakın olsun.</div><div class="sheet"><b>Ailemle taşınacağım.</b>Okula ve parka yakın bir mahalle arıyorum.</div><div class="sheet"><b>Fırınıma yeni şube arıyorum.</b>Teslimat kolay olsun.</div>'],
 ['Bölge önerileri','<div class="bubble">Konya’da üniversiteye yakın bir kafe açmak istiyorum.</div><div class="sheet">800 m içinde Selçuklu örneğinde 3 kampüs ve 5 kafe var. Şemsitebrizi örneğinde 1 kampüs ve 9 kafe var. Kampüse yakınlık önceliğin olduğu için önce Selçuklu’yu inceleyebilirsin.</div><b>Önerilen bölgeler</b>'+cardMap],
 ['Yakın çevre',cardMap+region('Selçuklu')+'<div class="sheet">400 m　•　<b style="display:inline">800 m</b>　•　1,5 km<br>Mesafeye göre çevredeki noktalar değişir.</div>'],
 ['Selçuklu',report(true)],
 ['Şemsitebrizi',report(false)],
 ['Taşınmaz adayı',region('Şemsitebrizi')+'<b>Taşınmaz adayı</b><div class="sheet"><b>Örnek dükkân · Yaklaşık konum</b><div class="notice">Bu kart bir örnektir. Güncel ilan bilgisi içermez.</div><div class="zone">Kullanım amacı<b>Kafe</b></div><br><b>Kaynak</b>MUHİT örnek verisi<br><br><b>Fiyat ve adres</b>Doğrulanmadı.<h4>Yerinde incele</h4>Güncel bedeli ve kullanım koşullarını kaynağından doğrula.</div>'],
 ['Okul ve park','<div class="bubble">Çocuğumun okuluna ve parka yakın bir mahalle arıyorum.</div><div class="sheet"><b>Selçuklu · 800 m</b>Seçtiğin okul ve bir park çemberin içinde. Günlük erişimi karşılaştırmak için okul çıkışında parka giden yolu yürü.</div>'+cardMap.replace('Rakip işletme','Park').replace('Taşınmaz','Okul')],
]
function phone(i) {
  return (
    '<div class="phone"><div class="glass"><div class="status">2:18 <i></i> ◢ ▰</div><div class="mobileTitle"><i></i><div>MUHİT-TİN<sub>Örnek uygulama ekranı</sub></div>✎</div><div class="page">' +
    pages[i][1] +
    '</div><div class="compose">İhtiyacını anlat… <b>↑</b></div></div></div>'
  )
}
export function showcase(devices, finalCollage, demo) {
  devices.innerHTML = [1, 3, 2].map(phone).join('')
  finalCollage.innerHTML = [0, 5, 3].map(phone).join('')
  let i = 0
  function display(n) {
    i = (n + pages.length) % pages.length
    demo.querySelector('#sample').innerHTML = phone(i)
    demo.querySelector('.browse strong').textContent =
      'Örnek uygulama ekranı · ' + (i + 1) + ' / 7'
  }
  demo.querySelector('.browse strong').textContent = ''
  demo
    .querySelectorAll('.browse button')
    .forEach((b, k) => (b.onclick = () => display(i + (k ? 1 : -1))))
  demo.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft')
      display(i + (e.key === 'ArrowRight' ? 1 : -1))
  })
  return display
}
