import { createLife } from './life'
import * as T from 'three'
import { buildDistrict } from './model'
import { symbol } from './marks'

// Focus (x,y,z), orbit radius, azimuth and elevation in degrees.
// Intermediate knots steer the camera above the roof line before changing blocks.
const path = [
  [0, -36, 22, -37, 102, -24, 29],
  [1, 4, 4, 6, 134, 8, 55],
  [2, 1, 4, 7, 74, 23, 38],
  [2.54, 13, 5, 10, 61, 4, 41],
  [3, 33, 4.1, 14, 23, -16, 18],
  [4, 15, 2, 16, 92, -23, 63],
  [5, 40, 3, 14, 46, 22, 32],
  [5.58, 64, 6, 16, 74, 52, 49],
  [6, 74, 3, 18, 79, 136, 32],
  [7, 35, 4, 10, 202, 162, 45],
]
function orbit(p) {
  const i = Math.max(
    0,
    path.findLastIndex((k) => k[0] <= p),
  )
  const a = path[Math.max(i - 1, 0)],
    b = path[i],
    c = path[i + 1] || b,
    d = path[i + 2] || c
  const t = (p - b[0]) / (c[0] - b[0] || 1)
  return b.map(
    (v, j) =>
      v +
      (c[j] - v) * t * t * (3 - 2 * t) +
      0.5 * t * (1 - t) * ((1 - t) * (c[j] - a[j]) - t * (d[j] - v)),
  )
}
const campus = [0, 10, 1],
  shop = [33, 3.6, 15],
  rival = [-28, 14, 5],
  school = [80, 11, 40]
const layers = [
  [],
  [
    [campus, 'okul', 'Eğitim'],
    [rival, 'dukkan', 'Rakip'],
    [shop, 'dukkan', 'İşletme'],
    [[0, 3, 40], 'yorum', 'Park'],
  ],
  [
    [campus, 'okul', 'Kampüs'],
    [[4, 1, 18], 'arama', 'Yaya yolu'],
    [rival, 'dukkan', 'Rakip'],
  ],
  [[shop, 'yorum', 'Yakındaki kafeler']],
  [
    [[14, 1, 15], 'kafe', 'Talep riski'],
    [campus, 'okul', 'Kampüs'],
    [shop, 'dukkan', 'Dükkân'],
  ],
  [
    [shop, 'a', '78,2 / 100'],
    [[47, 3.5, 15], 'b', '63,4 / 100'],
  ],
  [
    [school, 'okul', 'Okul'],
    [[47, 3.7, 15], 'dukkan', 'Aday 1'],
    [[113, 11, 34], 'dukkan', 'Aday 2'],
  ],
  [],
]
const mint = 0x73ffdb,
  gold = 0xffc066
export function createCity(canvas, container) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: false })
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(44, 1, 0.5, 490)
  scene.background = new T.Color(0x224862)
  scene.fog = new T.FogExp2(0x153952, 0.004)
  scene.add(new T.HemisphereLight(0xcde6ff, 0x728aab, 1.22))
  const moon = new T.DirectionalLight(0x9cddff, 1.3)
  moon.position.set(-48, 60, 15)
  scene.add(moon)
  const sun = new T.DirectionalLight(0xffbf8b, 1.15)
  sun.position.set(24, 17, -20)
  scene.add(sun)
  const { material, blur, texture } = buildDistrict(scene)
  const life = createLife(scene,blur)
  let portrait,
    ratio,
    fx,
    fy,
    w,
    h,
    index = -1,
    prev = -1
  const group = new T.Group()
  scene.add(group)
  const tmp = new T.Vector3()
  function resize() {
    w = innerWidth
    h = innerHeight
    portrait = matchMedia('(max-width:760px) and (orientation:portrait), (max-aspect-ratio:3/4)').matches
    ratio = Math.min(Math.max(devicePixelRatio,1.25), 2.25, Math.sqrt(3200000 / (w * h)))
    renderer.setPixelRatio(ratio)
    renderer.setSize(w, h, false)
    material.uniforms.scale.value = h * ratio * 1.14
    fx = portrait ? 0.5 : 0.69
    fy = portrait ? 0.301 : 0.5
    camera.setViewOffset(w, h, (0.5 - fx) * w, (0.5 - fy) * h, w, h)
    prev = -1
  }
  function reset() {
    container.replaceChildren()
    group.children.forEach((m) => {
      m.geometry.dispose()
      m.material.dispose()
    })
    group.clear()
  }
  function add(geo, color, opacity = 1) {
    const mat = new T.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false })
    const m = new T.Mesh(geo, mat)
    m.userData.alpha = opacity
    group.add(m)
    return m
  }
  function link(a, b, height, radius, c) {
    const start = new T.Vector3(...a),
      end = new T.Vector3(...b)
    const mid = start.clone().lerp(end, 0.5)
    mid.y += height
    const curve = new T.QuadraticBezierCurve3(start, mid, end)
    add(new T.TubeGeometry(curve, 40, radius, 5, false), c, 0.95)
    add(new T.TubeGeometry(curve, 40, radius * 3, 5, false), c, 0.13)
    const dot = add(new T.SphereGeometry(radius * 3.7, 10, 8), 0xfafffa)
    dot.userData.track = curve
  }
  function setup(i) {
    reset()
    const list = layers[i],
      width = [0, 0.105, 0.07, 0.03, 0.085, 0.055, 0.065, 0][i]
    list.forEach(([xyz, icon, title], k) => {
      const warm = k === 0 && (i === 4 || i === 5)
      const color = warm ? gold : mint
      const spot = document.createElement('div')
      spot.className = 'spot' + (warm ? ' warm' : '') + (k ? ' secondary' : '')
      spot.innerHTML = '<div>' + symbol(icon) + '<span>' + title + '</span></div>'
      container.append(spot)
      const dot = add(new T.SphereGeometry(width * 6, 12, 8), color)
      dot.position.set(...xyz)
      for (const r of [10, 18]) {
        const hoop = add(new T.RingGeometry(width * r, width * (r + 1.3), 48), color, 0.85)
        hoop.userData.pulse = r
        hoop.position.set(...xyz)
        hoop.rotation.x = -Math.PI / 2
      }
      if (k) link(xyz, list[0][0], i === 5 ? 13 : 15, width, color)
    })
    if (i === 1 || i === 4) {
      const center = i === 1 ? campus : list[0][0]
      for (const r of [7, 14, 21]) {
        const zone = add(new T.RingGeometry(r - 0.18, r, 90), i === 4 ? gold : mint, 0.8)
        zone.position.set(center[0], 0.57, center[2])
        zone.rotation.x = -Math.PI / 2
      }
    }
    if (i === 3) {
      for (let j = 0; j < 3; j++) link([29 + j * 4, 1, 16], [33, 5.7, 15], 3, 0.025, mint)
    }
  }
  function render(t,p) {
    life(t)
    for (const m of group.children) {
      const {track,pulse} = m.userData
      if (track) track.getPoint((p * 2.2 + t * .24) % 1, m.position)
      if (pulse) m.scale.setScalar(1 + .16 * Math.sin(t*3 - pulse*.25))
    }
    renderer.render(scene,camera)
  }
  function draw(progress, reduced, t) {
    if (progress === prev) {
      if (!reduced && progress>.18 && progress<6.86) render(t,progress)
      return
    }
    prev = progress
    // Keep a frame ready beneath the opening while the visitor is reading.
    if (progress > 6.86 || (progress < 0.18 && index === 0)) {
      container.style.opacity = 0
      return
    }
    const p = Math.max(0.18, progress)
    const [, x, y, z, distance, az, el] = orbit(p)
    const a = T.MathUtils.degToRad(az),
      b = T.MathUtils.degToRad(el)
    const closer = Math.max(0, 1 - Math.abs(3 - p))
    const r = distance * (portrait ? 1.68 - 0.39 * closer : 1)
    camera.position.set(
      x + r * Math.sin(a) * Math.cos(b),
      y + r * Math.sin(b),
      z + r * Math.cos(a) * Math.cos(b),
    )
    camera.lookAt(x, y, z)
    camera.updateMatrixWorld()
    scene.fog.density = 0.49 / (r + 19)
    const i = Math.round(p)
    if (i !== index) {
      index = i
      setup(i)
    }
    const alpha = T.MathUtils.smoothstep(0.5 - Math.abs(i - p), 0, 0.26)
    container.style.opacity = alpha
    group.children.forEach((m) => {
      m.material.opacity = m.userData.alpha * alpha

    })
    const occupied = []
    layers[i].forEach(([coords], k) => {
      const el = container.children[k]
      tmp.set(...coords).project(camera)
      const u = (tmp.x + 1) * 0.5 * w,
        v = (1 - tmp.y) * 0.5 * h
      const bw = el.offsetWidth,
        bh = el.offsetHeight
      const hide =
        tmp.z > 1 ||
        u < bw / 2 + 5 ||
        u > w - bw / 2 - 8 ||
        v - bh < h * 0.09 ||
        v > h * (portrait ? 0.49 : 0.85) ||
        (!portrait && (u - bw / 2 < w * 0.46 || u + bw / 2 > w * 0.93)) ||
        occupied.some(([X, Y, W]) => Math.abs(X - u) < (W + bw) / 2 + 6 && Math.abs(Y - v) < bh)
      if (!hide) occupied.push([u, v, bw])
      el.style.visibility = hide ? 'hidden' : 'visible'
      el.style.translate = u+'px '+v+'px'
      if (i === 3) {
        const label = el.querySelector('span')
        const content = p > 3.08 && !reduced ? 'Kafe · Rekabet' : 'Yakındaki kafeler'
        if (label.textContent !== content) label.textContent = content
      }
    })
    render(t,p)
  }
  function dispose() {
    reset()
    scene.traverse((m) => {
      m.geometry?.dispose()
      m.material?.dispose()
      if (m.isInstancedMesh) m.dispose()
    })
    texture.dispose()
    blur.dispose()
    renderer.dispose()
  }
  return { draw, resize, dispose }
}
