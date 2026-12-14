import { showcase } from './showcase'
import { initPanels } from './panels'
import { chapters } from './story'

const stillUrls = Array.from(
  { length: 6 },
  (_, n) => './sahneler/' + (n + 1) + '.webp',
)
const $ = (s) => document.querySelector(s)
const end = chapters.length - 1,
  two = (n) => String(n).padStart(2, '0')
const stage = $('#stage'),
  story = $('#story'),
  menu = $('#chapters'),
  about = $('#about')
const canvas = $('#world')
const opening = $('#opening'),
  closing = $('#closing'),
  tour = $('#tour'),
  next = $('#next')
const demo = $('#demo'),
  devices = $('#devices'),
  finalCollage = $('#final-collage')
const preview = showcase(devices, finalCollage, demo)
const webButton = $('#header-web-link')
const reduce = matchMedia('(prefers-reduced-motion: reduce)')
const clamp = (n) => Math.max(0, Math.min(1, n))
const ease = (n) => clamp(n) ** 2 * (3 - 2 * clamp(n))
let sceneTime = 0
let active = -1,
  pos = 0,
  maxScroll = 0,
  previous = 0,
  auto = false,
  travel = null,
  city = null
let dirty = true,
  raf = 0,
  lastPaint = -10,
  hold = 0,
  expectedY = null
let stills = []
const modal = () => menu.open || about.open || demo.open
const current = () => end * clamp(scrollY / maxScroll)
function setScroll(y) {
  expectedY = y
  scrollTo(0, y)
}
function updateChapter(index) {
  const [name, first, second, body] = chapters[index]
  active = index
  stage.classList.toggle('last', index === end)
  stage.classList.toggle('inside', index > 0)
  story.innerHTML =
    '<div class="eyebrow">' +
    name +
    '</div><h1>' +
    first +
    ' <em>' +
    second +
    '</em></h1>' +
    (body ? '<p>' + body + '</p>' : '') +
    (index === 0
      ? '<div class="audience">İlk dükkânını açarken, yeni bir şube planlarken veya taşınırken hangi bölgeleri araştırmaya değer bulacağını gör.</div><button class="action" aria-haspopup="dialog">Örnek ekranları gör <b aria-hidden="true">→</b></button>'
      : '') +
    (index === end
      ? '<div class="final-actions"><button class="action" aria-haspopup="dialog">Mobil uygulama yakında</button></div>'
      : '')
  if (index === 0)
    $('.action').onclick = () => {
      preview(0)
      openDialog(demo)
    }
  if (index === end) {
    $('.action').onclick = () => showInfo('app')
    const finalWebButton = webButton.cloneNode(true)
    finalWebButton.removeAttribute('id')
    $('.final-actions').prepend(finalWebButton)
  }
  for (const nav of [$('#chapters nav')]) {
    nav.querySelector('[aria-current]')?.removeAttribute('aria-current')
    nav.children[index].setAttribute('aria-current', 'step')
  }
  $('#counter span').textContent = two(index + 1)
  $('#next span').textContent =
    index === end ? 'Başlangıca dön' : 'Sonraki bölüm'
  $('#scroll').hidden = index !== 0
}
chapters.forEach(([name], i) => {
  for (const nav of [$('#chapters nav')]) {
    const btn = document.createElement('button')
    btn.setAttribute('aria-label', two(i + 1) + ' ' + name)
    btn.innerHTML = '<span>' + two(i + 1) + '</span>' + name
    btn.onclick = () => {
      if (menu.open) menu.close()
      go(i)
    }
    nav.append(btn)
  }
})
function openDialog(d) {
  d.showModal()
  d.scrollTop = 0
}
const showInfo = initPanels(menu, about, openDialog)
$('#menu').onclick = () => openDialog(menu)
for (const d of [menu, about, demo]) {
  d.querySelector('.close').onclick = () => d.close()
  d.onclick = (e) => {
    if (e.target === d && e.clientX < d.getBoundingClientRect().left) d.close()
  }
  d.onclose = () => {
    previous = 0
    wake()
  }
}
function play(value) {
  auto = value
  tour.setAttribute('aria-pressed', value)
  const label = value ? 'Geziyi durdur' : 'Otomatik gezi'
  tour.setAttribute('aria-label', label)
  $('#tour span').textContent = label
}
function interrupt() {
  if (auto) {
    play(false)
    dirty = true
  }
  travel = null
  wake()
}
function go(i) {
  interrupt()
  travel = {
    from: pos,
    to: i,
    time: 0,
    duration: reduce.matches ? 0 : 1.32 + Math.min(1, Math.abs(pos - i) * 0.14),
  }
}
tour.onclick = () => {
  if (auto) {
    interrupt()
    dirty = true
    return
  }
  travel = null
  play(true)
  expectedY = scrollY
  if (pos >= end - 0.01) {
    pos = 0
    setScroll(0)
  }
  hold = 1.2
  wake()
}
$('#home').onclick = () => go(0)
next.onclick = () => go(active === end ? 0 : active + 1)
$('#scroll').onclick = () => go(1)
for (const type of ['wheel', 'touchstart', 'pointerdown']) {
  addEventListener(
    type,
    (e) => {
      if (!modal() && (type === 'wheel' || !e.target.closest?.('button')))
        interrupt()
    },
    { passive: true },
  )
}
addEventListener('keydown', (e) => {
  if (modal() || e.metaKey || e.altKey || e.ctrlKey) return
  const i = travel?.to ?? active
  let dest
  if (
    ['ArrowDown', 'PageDown', 'ArrowRight'].includes(e.key) ||
    (e.key === ' ' && !e.target.closest('button'))
  )
    dest = Math.min(i + 1, end)
  if (['ArrowUp', 'PageUp', 'ArrowLeft'].includes(e.key))
    dest = Math.max(i - 1, 0)
  if (e.key === 'Home') dest = 0
  if (e.key === 'End') dest = end
  if (e.key === 'Escape') interrupt()
  if (dest != null) {
    e.preventDefault()
    go(dest)
  }
})
function paint() {
  const index = Math.round(pos),
    d = pos - index
  if (index !== active) updateChapter(index)
  const p = reduce.matches ? index : pos
  const moving = travel || auto || Math.abs(current() - pos) > 0.001
  story.style.transition = moving ? 'none' : 'opacity .28s'
  story.style.opacity =
    reduce.matches || !moving ? 1 : 1 - 0.84 * ease((Math.abs(d) - 0.26) / 0.24)
  story.style.marginTop = reduce.matches ? '0px' : -d * 44 + 'px'
  $('#counter i').style.transform = 'scaleX(' + (pos + 1) / 8 + ')'
  opening.style.opacity = 1 - ease((p - 0.32) / 0.52)
  devices.style.opacity = 1 - ease((p - 0.14) / 0.45)
  devices.style.transform =
    'translateY(-50%) scale(' + (1 + 0.13 * Math.min(p, 1)) + ')'
  closing.style.opacity = ease((p - 6.18) / 0.65)
  opening.style.transform = 'scale(' + (1 + 0.21 * Math.min(1, p)) + ')'
  finalCollage.style.opacity = ease((p - 6.38) / 0.5)
  finalCollage.style.setProperty('--collage-scale', 0.92 + 0.08 * ease((p - 6.38) / 0.62))
  const center = ease(p / 0.32) * ease((7 - p) / 0.17)
  canvas.style.opacity = center
  $('#reserve').style.opacity = center
  if (city) city.draw(p, reduce.matches, sceneTime)
  else
    stills.forEach((img, k) => {
      img.style.opacity = k ? ease((p - k - 0.24) / 0.52) : 1
    })
}
// A single normalized playhead controls natural scroll, scripted jumps and the tour.
// Street life runs on its own clock while the city is visible.
function tick(now) {
  raf = 0
  if (document.hidden || modal()) return
  const dt = previous ? Math.min(0.25, (now - previous) * 0.001) : 0
  previous = now
  if (travel) {
    travel.time += dt
    const t = travel.duration ? travel.time / travel.duration : 1
    pos = travel.from + (travel.to - travel.from) * ease(t)
    setScroll((maxScroll * pos) / end)
    if (t >= 1) travel = null
  } else if (auto) {
    if (hold > 0) hold -= dt
    else
      pos = Math.min(
        end,
        pos +
          dt *
            (0.077 +
              0.13 * ease((Math.abs(pos - Math.round(pos)) - 0.15) / 0.3)),
      )
    setScroll((maxScroll * pos) / end)
    if (pos >= end) play(false)
  } else {
    const gap = current() - pos
    pos +=
      reduce.matches || Math.abs(gap) < 0.0003
        ? gap
        : gap * (1 - Math.exp(-dt * 15))
  }
  const animate = city && !reduce.matches && pos > .18 && pos < 6.86
  if (animate) sceneTime += dt
  if (dirty || pos !== lastPaint) {
    paint()
    lastPaint = pos
    dirty = false
  } else if (animate) city.draw(pos,false,sceneTime)
  if (animate || auto || travel || Math.abs(current() - pos) > 0.00001) wake()
  else previous = 0
}
function wake() {
  if (!raf && !document.hidden && !modal()) raf = requestAnimationFrame(tick)
}
function resize() {
  const max = document.documentElement.scrollHeight - innerHeight
  if (maxScroll && Math.abs(max - maxScroll) > 1) setScroll((max * pos) / end)
  maxScroll = max

  city?.resize()
  dirty = true
  wake()
}
addEventListener('resize', resize)
addEventListener(
  'scroll',
  () => {
    if (
      auto &&
      expectedY != null &&
      Math.abs(scrollY - expectedY) > 2 &&
      !modal()
    )
      interrupt()
    wake()
  },
  { passive: true },
)
reduce.addEventListener('change', resize)
document.addEventListener('visibilitychange', () => {
  previous = 0
  wake()
})
resize()
pos = current()
paint()
// The stills were rendered from the same camera positions as the live scene.
function fallback() {
  city?.dispose()
  city = null
  canvas.hidden = true
  $('#labels').replaceChildren()
  if (!stills.length)
    stills = Array.from({ length: 6 }, (_, i) => {
      const img = new Image()
      img.src = stillUrls[i]
      img.alt = ''
      $('#reserve').append(img)
      return img
    })
  dirty = true
  wake()
}
canvas.addEventListener('webglcontextlost', fallback)
if (canvas.getContext('webgl2', { alpha: false, antialias: true })) {
  import('./city')
    .then(({ createCity }) => {
      if (canvas.hidden) return
      city = createCity(canvas, $('#labels'))
      resize()
    })
    .catch((err) => {
      console.warn('3B görünüm yerine şehir panoraması kullanılıyor.', err)
      fallback()
    })
} else fallback()
addEventListener('pagehide', (e) => {
  if (!e.persisted) city?.dispose()
})
