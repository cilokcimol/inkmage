// Fine strokes, high contrast shadows, cut specular highlights and light from the relic.
export const K = '#100d24',
  W = '#fffaff',
  G = 'gold',
  S = 'steel',
  D = 'dark',
  T = 'velvet',
  A = 'accent',
  H = 'hair',
  F = 'skin'
export const fill = (c) => (c[0] === '#' || c === 'none' || c.startsWith('hsl') ? c : 'url(#' + c + ')')
export const p = (d, c, s = 'none', w = 1, o = 1) =>
  '<path d="' +
  d +
  '" fill="' +
  fill(c) +
  '" stroke="' +
  fill(s) +
  '" stroke-width="' +
  w +
  '" opacity="' +
  o +
  '"/>'
export const l = (d, s, w = 1, o = 1) => p(d, 'none', s, w, o)
export const e = (x, y, r, c, h = r, s = 'none', w = 1, o = 1) =>
  `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${h}" fill="${fill(c)}" stroke="${fill(s)}" stroke-width="${w}" opacity="${o}"/>`
export const n = (count, make) => Array.from({ length: count }, (_, i) => make(i)).join('')
export const group = (t, body, cls = '') =>
  '<g transform="' + t + '" class="' + cls + '">' + body + '</g>'
export const at = (x, y, body, a = 0, s = 1) =>
  group('translate(' + x + ' ' + y + ') rotate(' + a + ') scale(' + s + ')', body)
export const move = (cls, b) => '<g class="' + cls + '">' + b + '</g>'
export const mirror = (b, x = 450) => b + group('translate(' + x * 2 + ' 0) scale(-1 1)', b)
export const round = (v) => Math.round(v * 10) / 10
export const rng = (a) => () => (a = (a * 48271) % 2147483647) / 2147483647
export function grad(id, colors, x = 0, y = 1, rad = false) {
  const t = rad ? 'radialGradient' : 'linearGradient'
  return (
    '<' +
    t +
    ' id="' +
    id +
    '" ' +
    (rad ? '' : 'x1="0" y1="0" x2="' + x + '" y2="' + y + '"') +
    '>' +
    colors
      .map(
        (v, i) =>
          '<stop offset="' +
          round((i * 100) / (colors.length - 1)) +
          '%" stop-color="' +
          v.split('/')[0] +
          '" stop-opacity="' +
          (v.split('/')[1] || 1) +
          '"/>',
      )
      .join('') +
    '</' +
    t +
    '>'
  )
}
export function defs(a) {
  const { light: u, mid: m, deep: d, hair: h, shade: b, eye: j, id: i } = a
  const skin =
    i === 5
      ? ['#331a40', '#74374c', '#aa5b47', '#ce815e', '#ffae75']
      : i === 4 || i === 1
        ? ['#4c2942', '#9a4d40', '#cd7556', '#ffbd84', '#ffdda5']
        : i === 9
          ? ['#573050', '#c8919f', '#ffd9d9', '#fff1e7', '#fffaff']
          : ['#793959', '#d68088', '#ffb9aa', '#ffe6d5', '#fff4f2']
  return (
    grad(
      G,
      ['#935033', '#ffdf88', '#fff9c8', '#c38144', '#764035', '#e7a250', '#ffffc8', '#9c5732'],
      0.56,
      0.76,
    ) +
    grad('leaf', ['#815029', '#ffecaf', '#d38e4b', '#ffe090'], 1, 0.1) +
    grad(S, ['#eefbff', '#b0bded', '#fff', '#7582ae', '#293369', '#c9e4ff'], 0.87, 0.4) +
    grad(D, [d, '#181328', '#090817', '#110d24', d], 0.97, 0.32) +
    grad(T, [m, d, '#1e163a', K, d, m], 1, 0.47) +
    grad(A, [u, m, d, m, u], 0.74, 0.8) +
    grad('glint', [W, u, m], 0.2, 0.9) +
    grad(F, skin, -0.08, 1) +
    grad('smoke', [d, K, m], 0.2, 0.9) +
    grad(H, [b, h, h, b, h], 0.22, 0.95) +
    grad('lock', [b, h, b], 0.5, 0.73) +
    grad('shade', [K, b, b, h], 0.72, 0.44) +
    grad('iris', [K, d, j, u, W], 0, 1) +
    grad('jewel', [K, d, m, u, W], 0.25, 0.92) +
    grad('blush', ['#ff596c/.42', '#ff7e62/0'], 0, 0, true) +
    grad('bloom', [W + '/.98', u + '/.65', m + '/.22', m + '/0'], 0, 0, true) +
    grad('fire', ['#fffde5', '#ffc266', '#f54a23', '#911347']) +
    grad('velour', ['#ff6374', '#ab1d42', '#500e2a', '#210e26', '#820b2a'], 0.68, 0.63) +
    grad('shell', [u, m, d, '#151226', m], 0.92, 0.12) +
    grad('feather', [W, '#fff5de', '#cfbbcc', '#998cb6', '#504570'], 0.4, 0.94)
  )
}
export function star(x, y, r, c = G, k = 8) {
  return p(
    'M' +
      Array.from({ length: k * 2 }, (_, i) => {
        const a = (Math.PI * i) / k,
          h = r * (i % 2 ? 0.26 : i % 4 ? 0.68 : 1)
        return round(x + h * Math.sin(a)) + ' ' + round(y + h * Math.cos(a))
      }).join('L') +
      'Z',
    c,
  )
}
export function jewel(x, y, s = 1, a = 0, border = G) {
  return at(
    x,
    y,
    p('M0 -38L23 0L0 38L-23 0Z', border, K, 1.6) +
      p('M0 -30L17 0L0 30L-17 0Z', 'jewel', K) +
      p('M0 -30L-5 0L0 30L-17 0M7 1L17 0L0 30Z', W, 'none', 0, 0.48) +
      l('M0 -28L7 1L-5 0L0 26M-17 0L-5 0M7 1L17 0', W, 1.2, 0.8) +
      e(-4, -10, 3, W) +
      e(0, 10, 20, 'bloom', 20, 'none', 1, 0.68),
    a,
    s,
  )
}
export function moon(x, y, r, angle = 0, c = G) {
  return at(
    x,
    y,
    p('M16 -38A42 42 0 1 0 38 14A36 36 0 0 1 16 -38Z', c, K, 1.5) +
      l('M8 -36A39 39 0 0 0 -16 34', '#fff4cf', 1.5) +
      star(18, -10, 14, 'leaf', 6),
    angle,
    r / 42,
  )
}
export function chain(x, y, X, Y, slack = 0, bead = 2, color = 'leaf') {
  const d = 'M' + x + ' ' + y + 'Q' + (X + x) / 2 + ' ' + ((Y + y) / 2 + slack) + ' ' + X + ' ' + Y
  const count = Math.max(2, Math.floor((Math.hypot(x - X, y - Y) + slack * 0.56) / (3.8 * bead)))
  return (
    l(d, K, 2.1) +
    l(d, color, 1.5) +
    n(count, (i) => {
      const a = i / count
      return e(round(x + (X - x) * a), round(y + (Y - y) * a + 2 * slack * a * (1 - a)), bead, color)
    })
  )
}
export function charm(x, y, k = 1, orn = 'jewel') {
  return at(
    x,
    y,
    move(
      'tassel',
      chain(0, 0, 0, 92, 0, 1.9) +
        e(0, 14, 5, G) +
        e(0, 60, 4, 'leaf') +
        star(0, 48, 12, G, 6) +
        (orn === 'moon' ? moon(0, 104, 24, -20) : jewel(0, 103, 0.75)) +
        chain(0, 126, 0, 145) +
        e(0, 153, 3.5, 'leaf', 10),
    ),
    0,
    k,
  )
}
export function rose(x, y, r, angle = 0) {
  return at(
    x,
    y,
    n(4, (k) =>
      group(
        'rotate(' + k * 37 + ') scale(' + (1 - 0.21 * k) + ')',
        n(6, (i) =>
          group(
            'rotate(' + i * 60 + ')',
            p('M-25 -5Q-44 -38 -13 -44Q4 -55 25 -34L32 -22Q12 -7 -25 -5Z', 'velour', '#350d25', 1.5) +
              l('M-29 -32Q-20 -39 -9 -41Q6 -52 28 -28', '#ff9b9d', 2) +
              l('M-18 -15L10 -34L5 -18', '#ff6b86', 2, 0.44),
          ),
        ),
      ),
    ) +
      e(0, 0, 6, '#811135') +
      l('M-5 -1Q2 -10 7 2Q-2 9 -2 1', '#ffadae', 2),
    angle,
    r / 47,
  )
}
export function gleams(seed, x, y, w, h, amount = 40) {
  let rand = rng(seed)
  return n(amount, (i) => {
    const u = round(x + w * rand()),
      v = round(y + h * rand())
    return i % 9 === 1
      ? e(u, v, 18, 'bloom') + star(u, v, 6 + rand() * 6, '#fff6ce', 6)
      : e(u, v, round(rand() * 1.9 + 0.4), i % 2 ? '#ffdf91' : W)
  })
}
// Tapered hair locks use two Béziers for contour and a second, offset pair for ink and light.
const cubic = (x0, y0, x1, y1, x2, y2, x3, y3, t) => {
  const u = 1 - t
  return [
    u * u * u * x0 + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t * x3,
    u * u * u * y0 + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t * y3,
  ]
}
export function lock(arr, w, base = H, side = 1, edge = K) {
  const coords = Array.from({ length: 19 }, (_, i) => cubic(...arr, i / 18))
  const pt = (i, b) => {
    const a = coords[i],
      f = coords[Math.max(0, i - 1)],
      z = coords[Math.min(18, i + 1)]
    let dx = z[0] - f[0],
      dy = z[1] - f[1],
      r =
        (w * (0.025 + 0.94 * Math.sin((i / 18) * Math.PI) ** 0.48) * (1 - (i / 18) ** 2)) /
        (Math.hypot(dx, dy) || 1)
    return round(a[0] + dy * b * r * side) + ' ' + round(a[1] - dx * b * r * side)
  }
  function edgepath(a, b, k) {
    let d = ''
    for (let i = a; i !== b; i += a < b ? 1 : -1) d += 'L' + pt(i, k)
    return d + 'L' + pt(b, k)
  }
  const ribbon = (u, v, from = 0, to = 18) =>
    'M' + edgepath(from, to, u).slice(1) + edgepath(to, from, v) + 'Z'
  return (
    p(ribbon(-0.61, 0.6), base, edge, 1.8) +
    p(ribbon(-0.59, -0.19, 1), K, 'none', 1, 0.21) +
    p(ribbon(-0.19, -0.11, 3, 15), K, 'none', 1, 0.22) +
    l('M' + edgepath(1, 18, 0.51).slice(1), W, 1.6, 0.72) +
    l('M' + edgepath(0, 15, 0.29).slice(1), W, 1, 0.48) +
    p(ribbon(0.08, 0.42, 6, 7), W, 'none', 1, 0.23)
  )
}
export const locks = (arr) =>
  arr
    .map(([a, b, c, d, e, f, g, h, w, t = H, k = 1]) => lock([a, b, c, d, e, f, g, h], w, t, k))
    .join('')
export function braid(x, y, a, s = 1) {
  return at(
    x,
    y,
    move(
      'tassel',
      n(9, (i) =>
        at(
          0,
          i * 24,
          p('M-18 -16Q-42 18 10 31Q22 6 -18 -16', 'lock', K, 2) +
            p('M20 -7Q-28 9 -13 41Q32 20 20 -7', H, K, 2) +
            l('M-16 -8L-4 4M16 4L-8 28', W, 2, 0.65),
          0,
          1 - i * 0.041,
        ),
      ) +
        e(0, 233, 15, G, 7) +
        p('M-7 237Q-22 269 11 305L6 276L16 286Q24 266 6 237Z', H, K, 2) +
        star(0, 237, 12),
    ),
    a,
    s,
  )
}
