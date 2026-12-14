import * as T from 'three'

// Reuse a small set of unit solids. Every object of one shape and finish
// is submitted as one batch, including the rows of windows and trees.
export function buildDistrict(scene) {
  let seed = 214
  function rand() {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
  const pick = (items) => items[Math.floor(rand() * items.length)]
  const shapes = {
    box: new T.BoxGeometry(),
    pane: new T.PlaneGeometry(),
    roof: new T.ConeGeometry(0.7071, 1, 4).rotateY(Math.PI / 4),
    round: new T.CylinderGeometry(0.5, 0.5, 1, 24),
    spike: new T.ConeGeometry(0.5, 1, 24),
    crown: new T.DodecahedronGeometry(0.5),
    pine: new T.ConeGeometry(0.5, 1, 8),
    ground: new T.PlaneGeometry().rotateX(-Math.PI / 2),
  }
  const lit = new T.MeshLambertMaterial({ flatShading: true })
  const bright = new T.MeshBasicMaterial()
  // One textured quad includes the window frame, glass, mullion and sill.
  const tile = document.createElement('canvas')
  tile.width = 64
  tile.height = 80
  const pen = tile.getContext('2d')
  pen.fillStyle = '#263444'
  pen.fillRect(0, 0, 64, 80)
  pen.fillStyle = '#fff'
  for (const x of [6, 33]) pen.fillRect(x, 6, 25, 64)
  pen.fillStyle = '#82919f'
  pen.fillRect(0, 74, 64, 6)
  const texture = new T.CanvasTexture(tile)
  texture.colorSpace = T.SRGBColorSpace
  texture.anisotropy = 4
  const glass = new T.MeshBasicMaterial({ map: texture })
  const batches = new Map(),
    obj = new T.Object3D(),
    glows = []
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 128
  const ctx = canvas.getContext('2d'),
    g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
  g.addColorStop(0, '#fff')
  g.addColorStop(0.1, '#ffffffae')
  g.addColorStop(0.43, '#ffffff50')
  g.addColorStop(1, '#ffffff00')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 128, 128)
  const blur = new T.CanvasTexture(canvas)
  const ao = new T.MeshBasicMaterial({ map: blur, transparent: true, depthWrite: false, opacity: 0.84 })
  const light = new T.MeshBasicMaterial({
    map: blur,
    transparent: true,
    blending: T.AdditiveBlending,
    depthWrite: false,
    opacity: 0.68,
  })
  function part(type, x, y, z, w, h, d, color, rot = 0, mat = lit) {
    const key = type + mat.id
    if (!batches.has(key)) batches.set(key, { geo: shapes[type], mat, all: [] })
    obj.position.set(x, y, z)
    obj.rotation.set(0, rot, 0)
    obj.scale.set(w, h, d)
    obj.updateMatrix()
    batches.get(key).all.push([obj.matrix.clone(), new T.Color(color)])
  }
  const box = (...args) => part('box', ...args)
  const cyl = (x, y, z, w, h, c, m) => part('round', x, y, z, w, h, w, c, 0, m)
  const shadow = (x, z, w, d, y = 0.34) => part('ground', x, y, z, w, 1, d, 0x020711, 0, ao)
  const pool = (x, z, w, d, c, y = 0.36) => part('ground', x, y, z, w, 1, d, c, 0, light)
  function glow(x, y, z, size, color = 0xffa24d) {
    glows.push([x, y, z, size, ...new T.Color(color).toArray()])
  }
  const street = 0x182e3e,
    paint = 0x8eadaf,
    granite = 0x496379,
    gold = 0xffc177
  const walls = [0xa89f92, 0x98796d, 0x758696, 0xa49483, 0x6d8292, 0x93a8a5, 0x8c918d]
  const roofs = [0x984734, 0x6e4140, 0x784438, 0x405269, 0x964e37]
  const green = [0x066052, 0x288368, 0x217652, 0x326846, 0x489467]
  const panes = [0x192e41, 0x243f50, 0xffb158, 0xffda95, 0x192e41, 0xa98565, 0x253742, 0xe19758]
  function tree(x, z, s = 1, detail = true) {
    const h = (3.8 + rand() * 2.3) * s
    const c = pick(green),
      slim = rand() < 0.28
    if (detail) {
      shadow(x, z, h * 1.7, h * 1.5, 0.42)
      box(x, h * 0.24, z, 0.32, h * 0.5, 0.32, 0x4d3935)
    }
    const r = h * (slim ? 0.4 : 0.78)
    part(slim ? 'pine' : 'crown', x, h * 0.7, z, r, h * (slim ? 1.42 : 0.86), r, c, rand() * 3)
    if (!slim && detail)
      part(
        'crown',
        x + r * 0.26,
        h * 0.64,
        z + r * 0.15,
        r * 0.75,
        h * 0.57,
        r * 0.71,
        pick(green),
        rand() * 3,
      )
  }
  function lamp(x, z) {
    box(x, 1.9, z, 0.12, 3.5, 0.12, 0x122431)
    box(x, 3.72, z, 0.44, 0.65, 0.44, 0xffdb98, 0, bright)
    part('roof', x, 4.17, z, 0.77, 0.32, 0.77, 0x183144)
    glow(x, 3.7, z, 5)
    pool(x, z, 10, 10, 0xff9d3e)
  }
  function building(x, z, w, d, floors, detail, shop = 0, uni = false) {
    const h = floors * 3.15 + 0.55,
      wall = uni ? 0xccb890 : pick(walls)
    box(x, h * 0.5 + 0.22, z, w, h, d, wall)
    box(x, h + 0.23, z, w + 0.48, 0.48, d + 0.48, 0x364053)
    if (detail) shadow(x, z, w * 2.4, d * 2.3)
    if (rand() < 0.78 || uni) {
      part('roof', x, h + 1.62, z, w + 0.7, 2.5, d + 0.7, uni ? 0x485766 : pick(roofs))
      box(x + w * 0.28, h + 1.85, z - 1, 1, 2.7, 1, 0x865b50)
    } else {
      box(x - 1, h + 1.2, z, w * 0.55, 2, d * 0.55, 0x718392)
      if (detail) cyl(x + 2, h + 1.42, z + 2, 1.72, 1.7, 0x61717a)
    }
    // Recessed window frames, lit panes and masonry bands.
    for (let side = 0; side < 4; side++) {
      const a = (side * Math.PI) / 2,
        dx = Math.sin(a),
        dz = Math.cos(a)
      const span = side % 2 ? d : w,
        r = (side % 2 ? w : d) / 2
      function face(u, y, out, width, height, depth, color, m = lit) {
        box(
          x + dx * (r + out) + dz * u,
          y,
          z + dz * (r + out) - dx * u,
          width,
          height,
          depth,
          color,
          a,
          m,
        )
      }
      const retail = shop && ((shop === 1 && side === 0) || (shop === -1 && side === 2))
      const n = Math.max(2, Math.floor(span / 2.75))
      if (!detail && ((side === 2 && z < 0) || (side === 0 && z > 40) || (side === 1 && x > 120)))
        continue
      for (let floor = retail ? 1 : 0; floor < floors; floor++) {
        const y = 2.14 + floor * 3.15
        if (detail) face(0, y - 1.38, 0.09, span + 0.12, 0.16, 0.23, 0x535663)
        for (let j = 0; j < n; j++) {
          const u = ((j + 0.5) / n - 0.5) * span
          const col = pick(panes)
          part(
            'pane',
            x + dx * (r + 0.04) + dz * u,
            y,
            z + dz * (r + 0.04) - dx * u,
            1.86,
            2.24,
            1,
            col,
            a,
            glass,
          )
          if (detail) rand()
          if (col === 0xffb158 && detail)
            glow(x + dx * (r + 0.3) + dz * u, y, z + dz * (r + 0.3) - dx * u, 3.8)
        }
      }
      if (retail) {
        face(0, 1.98, 0.15, span - 0.33, 3.28, 0.35, 0x1a3035)
        for (let i = -2; i <= 2; i++) {
          face(
            (i * span) / 5,
            1.81,
            0.36,
            span / 5 - 0.35,
            2.46,
            0.08,
            pick([0xffbd66, 0xf19b44, 0xffdc91]),
            bright,
          )
          face((i * span) / 5, 2.45, 0.42, span / 5 - 0.3, 0.084, 0.1, 0x39271d)
          if (i !== 0) face((i * span) / 5, 1, 0.48, span / 5 - 0.5, 0.7, 0.27, 0x825336)
        }
        const cloth = pick([0x1f7667, 0x9b3530, 0xb34732])
        for (let i = 0; i < 15; i++) {
          const u = ((i + 0.5) / 15 - 0.5) * span,
            clr = i % 2 ? cloth : 0xffd992
          face(u, 3.31, 1.14, span / 15, 0.17, 2, clr)
          face(u, 3.11, 2.08, span / 15, 0.38, 0.17, clr)
        }
        pool(x, z + dz * (r + 1.8), span * 1.6, 9, 0xff8d36)
        glow(x, 2, z + dz * (r + 0.72), 9)
      }
    }
  }
  function tower(x, z) {
    cyl(x, 0.6, z, 22, 0.8, granite)
    cyl(x, 14, z, 10, 28, 0xc18b60)
    for (const [y, w, h, c] of [
      [2, 12, 2, 0x6e5849],
      [20, 10.8, 0.8, 0x886146],
      [24, 12, 1, 0x513930],
      [25, 13, 0.5, 0xbc9168],
      [27, 11, 4, 0x997656],
      [29, 12, 0.6, 0x453631],
      [31, 8, 4, 0xcaa382],
    ])
      cyl(x, y, z, w, h, c)
    for (let i = 0; i < 16; i++) {
      const a = (i * Math.PI) / 8
      for (const [y, r] of [
        [12, 5],
        [22, 5],
        [27, 5.5],
        [31, 4],
      ]) {
        if (y === 12 && i % 2) continue
        box(x + r * Math.sin(a), y, z + r * Math.cos(a), 0.8, 1.9, 0.18, 0xffb556, a, bright)
        glow(x + (r + 0.2) * Math.sin(a), y, z + (r + 0.2) * Math.cos(a), 5)
      }
    }
    part('spike', x, 39, z, 10.5, 14, 10.5, 0x314259)
    cyl(x, 46, z, 0.22, 4, gold, bright)
    glow(x, 48, z, 3)
  }
  function park(x, z, school = false) {
    box(x, 0.32, z, 30, 0.15, 30, 0x367261)
    for (const a of [0, Math.PI / 2]) box(x, 0.4, z, 3, 0.06, 31, 0xbbac93, a)
    for (let i = 0; i < 21; i++) {
      tree(x + (i % 2 ? 1 : -1) * (4 + rand() * 10), z + (i % 4 < 2 ? 1 : -1) * (4 + rand() * 10), 1.15)
    }
    if (!school) {
      cyl(x, 0.52, z, 14, 0.25, 0xb7ae95)
      cyl(x, 0.85, z, 9, 0.54, 0xd9be95)
      cyl(x, 1.16, z, 8, 0.21, 0x3fbcbd, bright)
      cyl(x, 1.8, z, 1.2, 2, 0xb6c6b9)
      cyl(x, 2.7, z, 4, 0.38, 0xbfb498)
      glow(x, 2.6, z, 12, 0x66fff3)
    }
    for (const u of [-5, 5]) for (const v of [-5, 5]) lamp(x + u, z + v)
  }
  function campus(x, z, dir = 1) {
    building(x, z - dir * 5, 22, 10, 3, true, 0, true)
    for (const u of [-1, 1]) {
      building(x + u * 11, z + dir * 2, 6, 14, 2, true, 0, true)
      for (let v = 0; v < 4; v++) tree(x + u * (v % 2 ? 12 : 6), z + dir * 10 + rand() * 4, 0.75)
      lamp(x + u * 5, z + dir * 5)
    }
    for (let i = 0; i < 5; i++)
      box(x, 0.45 + i * 0.16, z + dir * (2.8 - i * 0.52), 11, 0.24, 1, 0xd5b997)
    for (let i = -2; i <= 2; i++) cyl(x + i * 2, 4, z + dir * 2, 0.67, 6.5, 0xeddab7)
    box(x, 7.34, z + dir * 1.5, 11, 0.7, 4, 0xd5c7ac)
    part('roof', x, 8.59, z + dir * 1.5, 11, 2, 4, 0x966050)
    pool(x, z + dir * 4, 19, 15, 0xff9d47, 0.58)
    glow(x, 4, z + dir * 2.5, 11)
  }
  box(112, -0.55, 0, 376, 1, 560, street)
  box(-240, -1.6, 0, 328, 1, 580, 0x0d4862)
  for (let i = 0; i < 500; i++) {
    box(-77 - rand() * 180, -1.08, rand() * 460 - 230, rand() * 6, 0.01, 0.18, 0x327282)
  }
  for (let i = -1; i <= 6; i++)
    for (let j = -5; j <= 5; j++) {
      const x = 40 * i,
        z = 40 * j,
        detail = i < 4 && j >= -2 && j <= 2
      box(x, 0.11, z, 32, 0.42, 32, granite)
      if (detail) {
        for (const a of [-1, 1])
          for (const b of [-1, 1]) {
            lamp(x + a * 15, z + b * 15)
            for (let m = 0; m < 5; m++)
              box(x + a * (17.2 + m * 1.38), 0.03, z + b * 13, 0.7, 0.06, 2.2, paint)
          }
        for (let m = -3; m <= 3; m++) {
          box(x + 20, 0.01, z + m * 4, 0.12, 0.07, 2.2, paint)
          box(x + m * 4, 0.01, z + 20, 2.2, 0.07, 0.12, paint)
        }
        // Keep the district layout stable when traffic is rendered separately.
        for (let m = 0; m < 6; m++) rand()
      }
      if (i === 0 && j === 0) {
        campus(x, z)
        continue
      }
      if (i === -1 && j === -1) {
        tower(x, z)
        continue
      }
      if ((i === 0 && j === 1) || (i === 2 && j === 0)) {
        park(x, z)
        continue
      }
      if (i === 2 && j === 1) {
        campus(x, z, -1)
        continue
      }
      if (i === 1 && j === 1) {
        for (const u of [-12, 12])
          for (const v of [-8, 0, 8]) {
            tree(x + u, z + v, 0.9)
            box(x + u * 0.75, 0.92, z + v, 1, 0.54, 3.5, 0x744332)
            lamp(x + u * 0.8, z + v + 2)
          }
        for (let k = 1; k <= 5; k++) {
          const u = k * 2.1
          box(x, 0.36, z - u, 14, 0.05, 0.12, paint)
          box(x, 0.36, z + u, 14, 0.05, 0.12, paint)
        }
        cyl(x, 0.6, z, 8, 0.46, 0xd6b685)
        cyl(x, 0.99, z, 7, 0.63, 0x24757a)
        glow(x, 1.5, z, 12, 0x70ffdf)
        continue
      }
      if (detail) {
        for (const a of [-1, 1])
          for (const b of [-1, 1]) {
            const retail = i === 1 && ((j === 0 && b === 1) || (j === 1 && b === -1))
            const f = retail ? (a === 1 ? 2 : 3) : 2 + Math.floor(rand() * 4)
            building(x + a * 7.24, z + b * 7.4, 11 + rand() * 2, 10.6 + rand() * 2, f, true, b)
          }
        for (let m = -1; m <= 1; m++) tree(x + m * 0.8, z + m * 12, 1.06)
        tree(x + 14.8, z + 4, 0.86)
        tree(x - 14.6, z - 6, 0.92)
      } else if (rand() > 0.11) {
        for (const a of [-1, 1]) {
          building(x + a * 7.8, z, 13, 17 + rand() * 9, 2 + Math.floor(rand() * 6), false)
        }
      } else for (let k = 0; k < 12; k++) tree(x + rand() * 25 - 12, z + rand() * 25 - 12, 1.7, false)
    }
  for (const x of [27.6, 38.3, 41.7, 52.4]) {
    box(x, 0.74, 15.4, 0.85, 0.83, 0.8, 0x974837)
    part('crown', x, 1.6, 15.4, 1.15, 1.35, 1.15, 0x33855b)
    glow(x, 3, 15.4, 3)
  }
  for (const x of [33, 47]) {
    const z = 7.4
    box(x, 3.76, z + 6.64, 6.2, 0.19, 0.08, gold, 0, bright)
    for (let n = 0; n < 8; n++)
      box(x - 4.5 + n * 1.28, 2.72, z + 7.75, 0.17, 0.16, 0.17, 0xffce77, 0, bright)
  }
  // Boardwalk and a row of small boats.
  box(-67, 0.08, 0, 16, 0.57, 430, 0x6a767b)
  for (let j = -15; j <= 15; j++) {
    tree(-63, j * 12)
    lamp(-73, j * 12)
    if (j % 3 === 0) {
      box(-81, 0.15, j * 12, 12, 0.55, 2, 0x796150)
      box(-85, 0.2, j * 12 + 4, 7, 0.86, 3, 0xd7ded4)
      box(-84, 1, j * 12 + 4, 3, 1.2, 2.6, 0x567380)
    }
  }
  for (const { geo, mat, all } of batches.values()) {
    const mesh = new T.InstancedMesh(geo, mat, all.length)
    all.forEach(([matrix, color], i) => {
      mesh.setMatrixAt(i, matrix)
      mesh.setColorAt(i, color)
    })
    scene.add(mesh)
  }
  // Small additive halos make street lights readable all the way up to map scale.
  const geo = new T.BufferGeometry()
  const attrs = new T.InterleavedBuffer(new Float32Array(glows.flat()), 7)
  geo.setAttribute('position', new T.InterleavedBufferAttribute(attrs, 3, 0))
  geo.setAttribute('size', new T.InterleavedBufferAttribute(attrs, 1, 3))
  geo.setAttribute('tint', new T.InterleavedBufferAttribute(attrs, 3, 4))
  const material = new T.ShaderMaterial({
    uniforms: { scale: { value: 1 } },
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    vertexShader: `attribute float size;attribute vec3 tint;uniform float scale;varying vec3 c;
    void main(){vec4 pos=modelViewMatrix*vec4(position,1.);
    gl_Position=projectionMatrix*pos;gl_PointSize=clamp(size*scale/max(.01,-pos.z),1.,170.);
    c=tint*(1.-smoothstep(40.,265.,-pos.z));}`,
    fragmentShader: `varying vec3 c;void main(){float r=length(gl_PointCoord-.5)*2.;
    gl_FragColor=vec4(c, pow(max(0.,1.-r),3.)*.85);}`,
  })
  scene.add(new T.Points(geo, material))
  return { material, blur, texture }
}
