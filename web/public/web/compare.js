const city = document.querySelector('#city')
const target = document.querySelector('#target')
const cards = document.querySelector('#districts')
const places = document.querySelector('#places')
const scenariosByDistrict = new Map()
const fields = Array.from(budget.elements)
const formatNumber = n => n.toLocaleString('tr-TR', {maximumFractionDigits:1})
const byName = (a,b) => a.localeCompare(b,'tr')
function options(select, names){
  select.replaceChildren(...names.map(name => new Option(name,name)))
}
options(city,Object.keys(iller).sort(byName))
city.value='Konya'
const pair = ['İlk ilçe','İkinci ilçe'].map((title,i)=>{
  const card = document.createElement('article')
  card.innerHTML = '<label>'+title+'<select></select></label><strong></strong><small>kişi / km²</small><p></p><a target="_blank" rel="noopener">Haritada aç ↗</a><output></output>'
  cards.append(card)
  const select = card.querySelector('select')
  select.onchange = () => refresh(i)
  return select
})
const keyFor = name => city.value+'/'+name
function compute(){
  calculate()
  const result = totals.textContent ? balance.textContent : 'Girdileri kontrol et'
  scenariosByDistrict.set(keyFor(target.value), {values:fields.map(el=>el.value), result})
  pair.forEach(select=>{
    const output = select.closest('article').querySelector('output')
    output.textContent = scenariosByDistrict.get(keyFor(select.value))?.result || 'Hesaplanmadı'
  })
}
function loadDistrict(){
  const state = scenariosByDistrict.get(keyFor(target.value))
  fields.forEach((el,i)=>el.value=state ? state.values[i] : el.defaultValue)
  compute()
}
function refresh(active){
  pair.forEach((select,i)=>{
    for(const option of select.options) option.disabled = option.value===pair[1-i].value
    const card = select.closest('article')
    const [population,area] = iller[city.value][select.value]
    card.querySelector('strong').textContent = formatNumber(population/area)
    card.querySelector('p').textContent = formatNumber(population)+' kişi · '+formatNumber(area)+' km²'
    card.querySelector('a').href = 'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(select.value+', '+city.value+', Türkiye')
  })
  options(target,pair.map(el=>el.value))
  target.selectedIndex = active
  loadDistrict()
}
function loadCity(){
  const districts = iller[city.value]
  const largest = Object.keys(districts).sort((a,b)=>districts[b][0]-districts[a][0])
  pair.forEach((select,i)=>{
    options(select,Object.keys(districts).sort(byName))
    select.value = largest[i]
  })
  places.hidden = city.value!=='Konya'
  places.open = false
  refresh(0)
}
target.onchange = loadDistrict
city.onchange = loadCity
budget.addEventListener('input',compute)
loadCity()
