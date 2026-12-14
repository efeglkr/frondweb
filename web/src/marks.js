// Original line symbols shared by the photographic plates and the 3D map.
const glyphs = {
  okul: 'M1 9 12 4 23 9 12 14Z M5 11v5q7 5 14 0v-5M22 10v6',
  ev: 'M2 11 12 2l10 9M4 10v11h6v-7h4v7h6V10',
  dukkan:
    'M3 12v9h18v-9M4 3h16l2 6a2.5 2.5 0 0 1-5 0 2.5 2.5 0 0 1-5 0 2.5 2.5 0 0 1-5 0 2.5 2.5 0 0 1-5 0Z M7 21v-6h5v6m4-6h2v2h-2Z',
  yorum: 'M20 15a4 4 0 0 1-4 4H9l-5 3v-4a4 4 0 0 1-2-4V7a4 4 0 0 1 4-4h11a4 4 0 0 1 4 4v8ZM7 9h9M7 13h5',
  kafe: 'M3 8h14v5a7 7 0 0 1-7 7 7 7 0 0 1-7-7ZM17 9h2a3 3 0 0 1 0 6h-2M6 2v3m4-3v3m4-3v3',
  arama: 'M17 17l5 5M19 11a8 8 0 1 1-16 0 8 8 0 1 1 16 0',
  a: 'M5 20 12 3l7 17M8 14h8',
  b: 'M7 12h6a4 4 0 0 0 0-8H7v16h7a4 4 0 0 0 0-8Z',
}
export function symbol(type) {
  return (
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="' +
    glyphs[type] +
    '"/></svg>'
  )
}

export function overlay(el, final = false) {
  const id = final ? 'end' : 'sky'
  const points = final
    ? [
        [914, 491, 'okul'],
        [1156, 676, 'ev'],
        [1397, 530, 'dukkan'],
        [743, 595],
        [1306, 405],
        [1530, 676],
        [1040, 372],
      ]
    : [
        [939, 573, 'okul'],
        [1080, 771, 'dukkan'],
        [1400, 620, 'ev'],
        [757, 725],
        [1162, 624],
        [1510, 756],
        [1580, 490],
        [1061, 414],
        [870, 851],
      ]
  const links = final
    ? [
        [0, 1, 232],
        [1, 2, 176],
        [3, 0, 124],
        [4, 2, 124],
        [2, 5, 151],
        [0, 6, 82],
        [4, 6, 116],
        [3, 1, 203],
      ]
    : [
        [3, 0, 150],
        [0, 1, 126],
        [1, 2, 210],
        [2, 5, 98],
        [2, 6, 165],
        [4, 2, 83],
        [3, 8, 58],
        [0, 7, 118],
        [1, 8, 110],
        [4, 0, 98],
        [1, 5, 155],
      ]
  const line = links
    .map(([a, b, r], i) => {
      const [x, y] = points[a],
        [u, v] = points[b]
      return (
        '<path d="M' +
        x +
        ' ' +
        y +
        ' Q' +
        (x + u) / 2 +
        ' ' +
        ((v + y) / 2 - r) +
        ' ' +
        u +
        ' ' +
        v +
        '" opacity="' +
        (i < 3 ? 0.92 : 0.53) +
        '" ' +
        (i > 4 ? 'stroke-dasharray="4 6"' : '') +
        '/>'
      )
    })
    .join('')
  const nodes = points
    .map(
      ([x, y, type]) =>
        '<g class="anchor" transform="translate(' +
        x +
        ' ' +
        y +
        ')"><circle r="24" fill="url(#' +
        id +
        ')"/><ellipse rx="' +
        (type ? 17 : 10) +
        '" ry="' +
        (type ? 6 : 4) +
        '" stroke="#5efed7" fill="none" opacity=".9"/><circle r="' +
        (type ? 5 : 3.4) +
        '" fill="#d5fff3"/>' +
        (type
          ? '<g class="pin"><path d="M0 0V-56" stroke="#76ffe3" stroke-width="1.6"/><circle cy="-84" r="38" fill="none" stroke="#83ffe3" opacity=".38"/><circle cy="-84" r="30" fill="#05283b" fill-opacity=".88" stroke="#85ffdf" stroke-width="1.7"/><g transform="translate(-15 -99)" color="#a1ffe5">' +
            symbol(type).replace('<svg ', '<svg width="30" height="30" ') +
            '</g></g>'
          : '') +
        '</g>',
    )
    .join('')
  el.insertAdjacentHTML(
    'beforeend',
    '<svg viewBox="0 0 1672 941" preserveAspectRatio="xMidYMid slice"><defs><radialGradient id="' +
      id +
      '"><stop stop-color="#06ffcc"/><stop offset="1" stop-color="#0bfaca" stop-opacity="0"/></radialGradient></defs><g stroke="#66ffdc" stroke-width="1.65" fill="none" style="filter:drop-shadow(0 0 4px #00e6dc)">' +
      line +
      '</g>' +
      nodes +
      '</svg>',
  )
  const svg = el.querySelector('svg')
  return () => {
    const w = el.clientWidth,
      h = el.clientHeight
    const scale = Math.max(w / 1672, h / 941)
    const l =
      ((1672 * scale - w) * parseFloat(getComputedStyle(el.firstChild).objectPosition)) / 100 / scale
    const t = (941 - h / scale) * 0.5
    svg.setAttribute('viewBox', [l, t, w / scale, h / scale].join(' '))
  }
}
