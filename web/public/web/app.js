'use strict'
const $=id=>document.getElementById(id)
const endpoint='https://muhit-erzincan-api.wisefig4096.chatgpt.site/v3/analyze'
const esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const money=n=>n.toLocaleString('tr-TR',{style:'currency',currency:'TRY'})
const dist=n=>n==null?'Ölçüm yok':n+' m'
const link=(url,title)=>/^https:\/\//i.test(url)?`<a target="_blank" rel="noopener noreferrer" href="${esc(url)}">${esc(title)} ↗</a>`:''
const stat=(label,value)=>`<div><small>${esc(label)}</small><strong>${esc(value??'—')}</strong></div>`
const list=(label,arr)=>arr?.length?`<h3>${label}</h3><ul>${arr.map(t=>'<li>'+esc(t)+'</li>').join('')}</ul>`:''
const sortTR=(a,b)=>a.localeCompare(b,'tr')
const city=$('city'),query=$('query'),results=$('results'),notice=$('notice')
if(location.protocol==='file:')$('home').href='../../Muhit.html'
for(const c of Object.keys(iller).sort(sortTR))city.add(new Option(c,c))
city.value='Konya'
for(const s of ['a','b'])for(const [id,name] of Object.entries(sectors).sort((a,b)=>sortTR(a[1],b[1])))$(s).add(new Option(name,id))
$('a').value='cafe'
$('b').value='bakery'
let mode,map,request
function clearResults(){
 request?.abort()
 request=null
 map?.remove()
 map=null
 results.replaceChildren()
 notice.textContent=''
 $('send').disabled=false
}
city.onchange=clearResults
for(const id of ['radius','a','b'])$(id).onchange=clearResults
query.oninput=clearResults
const prompts={
 entrepreneur:[['Üniversiteye yakın kafe','Üniversiteye yakın kafe açmak istiyorum. Aylık kiram en fazla 30 bin TL olsun.'],['Çiçekçi','Hastaneye yakın çiçekçi açmak istiyorum.'],['Yeni şube','Fırınım için yeni şube açmak istiyorum.'],['İş kolu seç','Ne açabilirim?']],
 family:[['Okul ve park','Okula ve parka yakın kiralık ev arıyorum. Aylık bütçem 20 bin TL.'],['Sağlık hizmetleri','Hastaneye ve markete yakın bir ev arıyorum.'],['Kiralık ev','Kiralık ev arıyorum.']]
}
function switchMode(m){
 clearResults()
 mode=m
 document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===m))
 $('pair').hidden=m!=='compare'
 $('ask').hidden=query.disabled=m==='compare'
 $('examples').replaceChildren()
 query.value=''
 query.placeholder=prompts[m]?.[0][1]||''
 for(const [label,text] of prompts[m]||[]){
  const b=document.createElement('button')
  b.type='button';b.textContent=label
  b.onclick=()=>{clearResults();query.value=text;query.focus()}
  $('examples').append(b)
 }
}
document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>switchMode(b.dataset.mode))
switchMode('entrepreneur')
function area(l,i,family){
 const c=l.competition,a=l.access||{},fit=l.businessFit
 return `<article id="area${i}"><small>${esc(l.district)} · ${l.radiusM} m ${l.coverage==='partial'?'· Kısmi veri':''}</small>
 <div class="row"><h2>${i+1}. ${esc(l.name)}</h2><strong>Uygunluk ${l.score} / 100</strong></div>
 ${list('Neden burası?',l.reasons)}
 <div class="grid">${stat('İlçe nüfusu',l.districtStats?.population?.toLocaleString('tr-TR'))}${stat('İlgi noktası',l.poiCount)}
 ${c?stat('Rakip işletme',l.supply)+stat('Beklenen işletme',l.expectedSupply)+stat('Arz açığı endeksi',l.gapIndex):''}</div>
 ${list(family?'Yaşam avantajları':'Fırsatlar',l.opportunities)}${list('Dikkat edilecekler',l.risks)}
 ${c?`<details><summary>Detaylı rekabet analizi</summary><div class="grid">${[300,800,1500].map(x=>stat(x+' m içindeki rakip',c['rivalCount'+x])).join('')}${stat('En yakın rakip',dist(c.nearestM))}${stat('İl ortalaması',c.cityAverage)}${stat('Rakip / km²',c.perKm2)}</div>Mesafe halkaları iç içedir. Sayılar toplanmaz.</details>`:''}
 <details><summary>Ulaşım ve erişilebilirlik</summary><div class="grid">${Object.entries({transitM:'Toplu taşıma',parkingM:'Otopark',mainRoadM:'Ana yol',crossingM:'Yaya geçidi',serviceRoadM:'Servis yolu',turningCircleM:'Dönüş noktası'}).map(([k,v])=>stat(v,dist(a[k]))).join('')}</div>Mesafeler kuş uçuşudur.</details>
 ${fit?`<details><summary>İşletme ve ruhsat koşulları</summary>${list('İşletme gereksinimleri',fit.operations)}${list('Saha kontrolü',fit.field)}${(fit.requirements||[]).map(r=>'<p>'+esc(r.label)+' '+link(r.source?.url,r.source?.label)+'</p>').join('')}Ruhsat uygunluğunu ilgili kurumdan doğrula.</details>`:''}
 <div class="chips"><button data-index="${i}">Haritada göster</button>${family?'':'<a href="#finance">Finansal simülasyon →</a>'}</div></article>`
}
function property(p){
 return `<article><small>${esc(p.district)} · ${p.deal==='rent'?'Kiralık':'Satılık'} · ${esc(p.areaM2)} m²</small><h3>${esc(p.address)}</h3>
 <strong>${money(p.amountTRY)} ${p.period==='year'?'/ yıl':p.period==='month'?'/ ay':''}</strong>
 <p>${p.priceType==='auction_estimate'?'Tahmini ihale bedeli · ':''}${esc(p.source)} · Kontrol ${esc(p.checked)}</p>
 ${link(p.url,'İlanı aç')} ${p.lat&&p.lon?link('https://www.google.com/maps?q='+p.lat+','+p.lon,'Yaklaşık konum'):''}</article>`
}
function render(data,params){
 if(map)map.remove()
 map=null
 const ls=data.locations||[],family=data.intent?.profile==='family',props=data.properties||[],others=data.otherProperties||[]
 notice.textContent=data.reply||data.error||'Sonuç bulunamadı.'
 results.innerHTML='<div class="chips" id="choices"></div>'
 for(const opt of data.question?.options||[]){
  const b=document.createElement('button');b.textContent=opt.label
  b.onclick=()=>run({...params,[data.question.field]:opt.id})
  $('choices').append(b)
 }
 if(data.question?.field==='sector'&&data.question.options.length===2){
  const b=document.createElement('button');b.textContent='İkisini karşılaştır'
  b.onclick=()=>{switchMode('compare');[$('a').value,$('b').value]=data.question.options.map(o=>o.id);$('search').requestSubmit()}
  $('choices').append(b)
 }
 if(!ls.length&&!props.length&&!others.length){
  return
 }
 const content=document.createElement('div')
 content.innerHTML=`<h2>${esc(data.intent.city)} · ${esc(data.intent.sectorLabel)}</h2>
 <p>${data.scannedAreas} bölge incelendi · ${data.meta.radiusM} m · Harita verisi ${esc(data.meta.snapshot)}</p>
 ${data.focusSatisfied===false?'<p>Yakınlık tercihi tam karşılanamadı. Alternatifler gösteriliyor.</p>':''}
 <div id="map"></div><small>Numaralar önerilen bölgeleri, turuncu noktalar rakipleri, mor noktalar ilanları gösterir. ${data.competitorsTruncated?'Rakiplerin bir kısmı gösteriliyor.':''}</small><p id="mapStatus"></p>
 <div class="chips" id="jump"></div>
 ${ls.map((l,i)=>area(l,i,family)).join('')}
 <h2 id="listings">${family?'Eşleşen konutlar':'Eşleşen taşınmazlar'} (${props.length})</h2>
 <p>${esc(data.propertyCheck?.note)} İlanların güncelliğini kaynaktan kontrol et.</p>
 ${props.map(property).join('')}${others.length?'<details><summary>İl genelindeki diğer ilanlar ('+others.length+')</summary>'+others.map(property).join('')+'</details>':''}
 <small>${esc(data.meta.caveat)} ${link(data.meta.sourceUrl,data.meta.source)}</small>`
 results.append(content)
 $('jump').innerHTML=ls.map((l,i)=>`<a href="#area${i}">${i+1}. ${esc(l.name)}</a>`).join('')+' <a href="#listings">İlanlar ↓</a>'
 map=L.map('map',{scrollWheelZoom:false,zoomAnimation:false,fadeAnimation:false,markerZoomAnimation:false}).setView([data.cityCenter.lat,data.cityCenter.lon],12)
 const valid=l=>Number.isFinite(l.lat)&&Number.isFinite(l.lon)
 const xy=l=>[l.lat,l.lon]
 for(const l of [...(data.competitors||[]),...props].filter(valid))L.circleMarker(xy(l),{radius:l.address?7:4,color:'white',weight:1,fillOpacity:.95,fillColor:l.address?'#882ee2':'#f57623'}).bindPopup(esc(l.address||'Rakip işletme')).addTo(map)
 const bounds=L.latLngBounds([])
 ls.forEach((l,i)=>{
  const btn=content.querySelector('[data-index="'+i+'"]')
  if(!valid(l)){btn.disabled=true;btn.textContent='Konum bulunamadı';return}
  const circle=L.circle(xy(l),{radius:l.radiusM,color:'#027d70',weight:2,fillOpacity:.09}).addTo(map)
  bounds.extend(circle.getBounds())
  const marker=L.marker(xy(l),{icon:L.divIcon({className:'pin',iconSize:[23,23],html:String(i+1)})}).bindPopup('<a href="#area'+i+'">'+esc(l.name)+' · '+l.score+'</a>').addTo(map)
  btn.onclick=()=>{ $('map').scrollIntoView({block:'center'});map.fitBounds(circle.getBounds(),{animate:false});marker.openPopup() }
 })
 function overview(){
  if(bounds.isValid())map.fitBounds(bounds,{animate:false,padding:[22,22]})
 }
 overview()
 const currentMap=map
 const status=$('mapStatus')
 const tiles=L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}',{
  maxZoom:19,
  attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> Tiles © Esri, HERE, Garmin, USGS, Intermap, GIS User Community'
 })
 const failures=new Set()
 function updateStatus(){
  status.hidden=!failures.size
 }
 tiles.on('tileerror',({tile})=>{
  if(currentMap!==map)return
  failures.add(tile)
  updateStatus()
 }).on('tileunload',({tile})=>{failures.delete(tile);updateStatus()})
 status.hidden=true
 status.textContent='Harita tam yüklenemedi. '
 const retry=document.createElement('button')
 retry.textContent='Haritayı yenile'
 retry.onclick=()=>{failures.clear();updateStatus();tiles.redraw()}
 status.append(retry)
 tiles.addTo(map)
 L.control.scale({imperial:false}).addTo(map)
 const reset=document.createElement('button')
 reset.textContent='Tüm bölgeleri göster'
 reset.onclick=overview
 $('jump').prepend(reset)
 ls.forEach((l,i)=>{
  if(valid(l))content.querySelector('[data-index="'+i+'"]').insertAdjacentHTML('afterend',link('https://www.google.com/maps/search/?api=1&query='+l.lat+','+l.lon,'Google Haritalar'))
 })
}
async function run(params){
 clearResults()
 const current=request=new AbortController()
 const clock=setTimeout(()=>current.abort(),35000)
 $('send').disabled=true
 notice.textContent='Bölgeler ve çevre verileri inceleniyor…'
 notice.scrollIntoView({block:'nearest'})
 async function post(body){
  const response=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:current.signal})
  const data=await response.json()
  if(!response.ok)throw new Error(data.error||'Servis yanıt vermedi.')
  return data
 }
 try{
  if(mode==='compare'){
   const ids=[$('a').value,$('b').value]
   if(ids[0]===ids[1])throw Error('İki farklı sektör seç.')
   const bodies=ids.map(sector=>({...params,sector,text:sectors[sector]+' açmak istiyorum.'}))
   const both=await Promise.all(bodies.map(post))
   if(current!==request)return
   const comparison=document.createElement('div')
   comparison.className='grid'
   comparison.innerHTML=both.map((d,i)=>{
    const l=d.locations?.[0]
    return '<div><h3>'+esc(sectors[ids[i]])+'</h3>'+(l?stat(l.name+' · '+l.district,l.score+' / 100')+stat('Rakip işletme',l.supply)+stat('Arz açığı endeksi',l.gapIndex):'<p>'+esc(d.reply)+'</p>')+'<button>Detayları aç</button></div>'
   }).join('')
   function show(i){
    render(both[i],bodies[i])
    results.prepend(comparison)
    comparison.querySelectorAll('button').forEach((b,j)=>{b.onclick=()=>show(j);b.setAttribute('aria-pressed',i===j)})
   }
   show(0)
  }else{
   const data=await post(params)
   if(current===request)render(data,params)
  }
 }catch(e){
  if(current!==request)return
  notice.textContent=current.signal.aborted?'İstek zaman aşımına uğradı.':e instanceof TypeError?'Analiz yüklenemedi. Bağlantını kontrol et. İlçeler ve simülasyon çevrimdışı da çalışır.':e.message
  const retry=document.createElement('button');retry.textContent='Tekrar dene';retry.onclick=()=>run(params);notice.append(' ',retry)
 }finally{clearTimeout(clock);if(current===request)$('send').disabled=false}
}
$('search').onsubmit=e=>{
 e.preventDefault()
 if(mode!=='compare'&&!query.value.trim()){notice.textContent='Lütfen bir analiz isteği yaz.';return}
 run({city:city.value,radiusM:+$('radius').value,profile:mode==='family'?'family':'entrepreneur',text:query.value.trim()})
}
const calc=$('calc'),numbers=$('numbers')
const calcStatus=$('calcStatus')
let runCount=0
function clearCalculation(){
 numbers.replaceChildren()
 numbers.style.minHeight=''
 calcStatus.textContent=''
}
calc.onreset=clearCalculation
calc.oninput=()=>{
 if(numbers.childElementCount)numbers.style.minHeight=numbers.offsetHeight+'px'
 numbers.replaceChildren()
 calcStatus.textContent='Yeni değerlerle hesaplamak için simülasyonu çalıştır.'
}
calc.addEventListener('invalid',()=>{
 calcStatus.textContent='İşaretli alanı kontrol et. Gün sayısı 1–31 arasında, sipariş sayısı pozitif tam sayı olmalı.'
},true)
$('example').onclick=()=>{
 ;[90000,75,26,60].forEach((v,i)=>calc.elements[i].value=v)
 calc.requestSubmit()
}
calc.onsubmit=e=>{
 e.preventDefault()
 clearCalculation()
 const [fixed,margin,days,sales]=Array.from(calc.querySelectorAll('input'),el=>el.valueAsNumber)
 const cost=Math.round(fixed*100),unit=Math.round(margin*100)
 if(![cost,unit,unit*days*sales*120].every(Number.isSafeInteger)){numbers.textContent='Daha küçük değerler gir.';return}
 const threshold=Math.ceil(cost/(unit*days))
 numbers.innerHTML='<div class="stat"><small>Günlük başa baş noktası</small><strong>'+threshold.toLocaleString('tr-TR')+' sipariş</strong></div><h3>Aylık satış senaryoları</h3><div class="grid">'+[80,100,120].map((pct,i)=>{
  const amount=Math.round(unit*days*sales*pct/100)-cost
  return '<div><small>'+['%20 düşük satış','Temel senaryo','%20 yüksek satış'][i]+'</small><strong class="'+(amount<0?'loss':'')+'">'+money(amount/100)+'</strong>'+String(sales*pct/100).replace('.',',')+' sipariş / gün</div>'
 }).join('')+'</div>'
 runCount++
 calcStatus.textContent=runCount+'. hesaplama tamamlandı · Temel senaryo '+money((unit*days*sales-cost)/100)
 calcStatus.scrollIntoView({block:'nearest'})
}
