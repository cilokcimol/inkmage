import { Group, PerspectiveCamera, Vector3 } from 'three'

function prng(seed) {
  return () => (seed = (seed * 16807) % 2147483647) / 2147483647
}
function orb(c, x, y, r, colors) {
  const gr = c.createRadialGradient(x, y, 0, x, y, r)
  colors.forEach((color, i) => gr.addColorStop(i / (colors.length - 1), color))
  c.fillStyle = gr
  c.fillRect(x - r, y - r, r * 2, r * 2)
}
function stroke(c, pts, color, size, close = false) {
  c.beginPath()
  for (const [x, y] of pts) c.lineTo(x, y)
  if (close) c.closePath()
  c.strokeStyle = color
  c.lineWidth = size
  c.stroke()
}
function paint(c, pts, color, outline, size = 1) {
  c.beginPath()
  for (const [x, y] of pts) c.lineTo(x, y)
  c.closePath()
  c.fillStyle = color
  c.fill()
  if (outline) {
    c.strokeStyle = outline
    c.lineWidth = size
    c.stroke()
  }
}
function grad(c, x, y, X, Y, ...colors) {
  const g = c.createLinearGradient(x, y, X, Y)
  colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v))
  return g
}
function castle(c, x, y, h, rand) {
  c.save()
  c.translate(x, y)
  c.scale(h / 200, h / 200)
  function tower(x, y, w, h) {
    let a = w * 0.54,
      r = x + a,
      l = x - a
    c.fillStyle = '#100d24'
    c.fillRect(l, y, w, h)
    c.fillStyle = '#7563af'
    c.fillRect(l, y, w * 0.12, h)
    c.fillStyle = '#252049'
    c.fillRect(l + w * 0.12, y, w * 0.3, h)
    paint(
      c,
      [
        [l - 3, y + 4],
        [x - a * 0.45, y - w * 0.68],
        [x, y - w * 2.3],
        [x + a * 0.45, y - w * 0.68],
        [r + 4, y + 4],
      ],
      '#171030',
      '#69559f',
      0.5,
    )
    paint(
      c,
      [
        [l - 3, y + 4],
        [x - a * 0.45, y - w * 0.68],
        [x, y - w * 2.3],
        [x - a * 0.2, y + 2],
      ],
      '#69559f',
    )
    c.fillStyle = '#17102e'
    c.fillRect(l - 2, y + 2, w + 5, 3)
    if (w > 11)
      for (let k = 0; k < 4; k++)
        for (let j = 1; j < 4; j++) {
          if (rand() > 0.45) {
            c.fillStyle = rand() > 0.4 ? '#eac3ff' : '#9074cc'
            c.fillRect(l + j * w * 0.24, y + 8 + k * 15, 1, 4)
          }
        }
  }
  tower(0, -108, 29, 125)
  tower(-30, -78, 17, 100)
  tower(21, -81, 19, 112)
  tower(36, -40, 10, 85)
  tower(-10, -52, 23, 75)
  tower(8, -33, 15, 80)
  tower(-46, -47, 11, 65)
  paint(
    c,
    [
      [-55, -17],
      [26, -12],
      [60, 18],
      [51, 59],
      [-60, 65],
    ],
    '#15102b',
  )
  c.restore()
}
// Sky remains cached while foreground geometry moves.
export function sky(canvas) {
  let w = canvas.clientWidth,
    h = canvas.clientHeight
  if (!w || !h) return
  let d = Math.min(2, window.devicePixelRatio || 1)
  canvas.width = w * d
  canvas.height = h * d
  const c = canvas.getContext('2d')
  c.scale(d, d)
  const rand = prng(783),
    small = w < 760,
    scale = Math.min(w / 1440, h / 880)
  c.fillStyle = grad(c, 0, 0, w * 0.18, h, '#08071b', '#131032', '#3d2879', '#0d0a23')
  c.fillRect(0, 0, w, h)
  orb(c, 0.77 * w, 0.52 * h, w * 0.53, ['#ba8fff', '#6940cb', '#46318c66', '#35238900'])
  orb(c, 0.53 * w, 0.7 * h, w * 0.48, ['#a77aff', '#642dda88', '#5b3bc000'])
  c.globalCompositeOperation = 'screen'
  // Distant star cloud.
  for (let i = 0; i < 500; i++) {
    let x = rand() * w,
      y = h * (0.55 - (x / w) * 0.52 + (rand() + rand() + rand() - 1.5) * 0.21)
    orb(c, x, y, rand() * h * 0.084, ['#786cf60c', '#36288007', '#572db600'])
  }
  for (let i = 0; i < Math.round((w * h) / 790); i++) {
    let x = rand() * w,
      y = rand() * h,
      r = rand() ** 4 * 1.23 + 0.25
    c.globalAlpha = 0.2 + rand() * 0.75
    c.fillStyle = rand() > 0.22 ? '#d9ccff' : '#ffd693'
    c.beginPath()
    c.arc(x, y, r, 0, 7)
    c.fill()
    if (r > 1.37) {
      orb(c, x, y, r * 8, ['#bf8dff99', '#6745ff00'])
      stroke(
        c,
        [
          [x - 3, y],
          [x + 3, y],
        ],
        '#fffdec',
        0.6,
      )
      stroke(
        c,
        [
          [x, y - 5],
          [x, y + 5],
        ],
        '#fffdec',
        0.8,
      )
    }
  }
  c.globalAlpha = 1
  for (const [px, py, s] of [
    [0.06, 0.37, 100],
    [0.5, 0.28, 103],
    [0.64, 0.092, 65],
    [0.94, 0.29, 130],
    [0.37, 0.12, 68],
  ]) {
    const x = w * px,
      y = h * py,
      l = s * scale
    stroke(
      c,
      [
        [x, y],
        [x + l, y - l * 0.53],
      ],
      grad(c, x, y, x + l, y - l * 0.53, '#e8daff', '#967bff00'),
      scale * 1.35,
    )
    orb(c, x, y, 5, ['#edddff', '#6b45ff00'])
  }
  c.globalCompositeOperation = 'source-over'
  const base = small ? 0.34 : 0.76
  for (let layer = 0; layer < 4; layer++) {
    let points = [[0, h]]
    for (let i = 0; i <= 300; i++) {
      let p = i / 300,
        dx = p * w,
        dy =
          h *
          (base +
            layer * 0.063 +
            Math.sin(p * 22 + layer) * 0.042 +
            Math.sin(p * 47 + layer) * 0.013 +
            rand() * 0.012 -
            0.128 * Math.pow(Math.abs(p - 0.5) * 2, 4))
      points.push([dx, dy])
    }
    points.push([w, h])
    paint(c, points, ['#32226288', '#231748', '#181332', '#09081c'][layer])
    if (layer === 1) {
      castle(c, 0.948 * w, h * base, 230 * scale, rand)
      castle(c, 0.05 * w, h * (base + 0.04), 170 * scale, rand)
    }
    if (layer === 2)
      for (let i = 0; i < 200; i++) {
        let [x, y] = points[1 + Math.floor(rand() * 300)],
          height = (6 + rand() * 50) * scale
        paint(
          c,
          [
            [x, y - height],
            [x + height * 0.12, y],
            [x - height * 0.14, y],
          ],
          '#181332',
        )
      }
  }
  for (let i = 0; i < 96; i++) {
    c.save()
    c.translate(w * rand(), h * (base + rand() * 0.18 - 0.08))
    c.scale(1, 0.12)
    orb(c, 0, 0, rand() * w * 0.24, ['#9371ef27', '#8863f400'])
    c.restore()
  }
  c.fillStyle = small
    ? grad(c, 0, h * 0.28, 0, h * 0.64, '#0c081600', '#0c091ee3', '#090819')
    : grad(c, 0, 0, w * 0.66, 0, '#08071989', '#080719cf', '#0c0920ba', '#10092200')
  c.fillRect(0, 0, w, h)
}
const range = (n, fn) => Array.from({ length: n }, (_, i) => fn(i))
const tau = Math.PI * 2
// An open, articulated spellbook. Project with Three's scene graph onto a 2D
// canvas to retain crisp ink outlines even on devices without a WebGL driver.
export function spell(canvas) {
  const cam = new PerspectiveCamera(44, 900 / 940, 10, 4000)
  cam.position.z = 940 / (2 * Math.tan((22 * Math.PI) / 180))
  cam.updateMatrixWorld()
  const root = new Group(),
    book = new Group(),
    stone = new Group()
  root.add(book, stone)
  const v = new Vector3(),
    rnd = prng(601),
    particles = range(104, () => [rnd(), rnd(), rnd(), rnd()])
  const project = (node, x, y, z) => {
    v.set(x, y, z).applyMatrix4(node.matrixWorld).project(cam)
    return [450 + 450 * v.x, 470 - 470 * v.y]
  }
  let c = canvas.getContext('2d')
  const gold = '#f7c782',
    wire = '#ffe4ae'
  function volume(side, t) {
    const pt = (u, y, z = 0) => project(book, side * u * 207, y + Math.sin(u * 2.85) * 20 + u * 56, z)
    const edge = (y, z, a = 0, b = 1) => range(17, (i) => pt(a + ((b - a) * i) / 16, y, z))
    const ribbon = (a, b) => a.concat(b.slice().reverse())
    const tip = pt(1, 0),
      joint = pt(0, 0)
    const gradient = (...colors) => grad(c, ...joint, ...tip, ...colors)
    // Pages, binding and rim light
    paint(
      c,
      ribbon(edge(0, -85), edge(0, 80)),
      gradient('#fff5ff', '#fcf6ff', '#e3b5ff', '#fff9fc'),
      '#f3daff',
      2,
    )
    for (let i = 0; i < 10; i++) stroke(c, edge(1, -56 + i * 12, 0.14, 0.83), '#a065c5a3', 1.55)
    paint(c, [pt(0.95, 0, -85), pt(0.95, 0, 80), pt(0.95, -130, 79), pt(0.95, -130, -80)], '#cc99eb')
    paint(
      c,
      ribbon(edge(0, 80, 0, 0.96), edge(-30, 80, 0, 0.96)),
      gradient('#fff9ff', '#ffe7f2', '#d7a3fc', '#fff3ff'),
    )
    for (let i = 0; i < 6; i++) stroke(c, edge(-6 * i, 80, 0, 0.96), '#9260b0', 1)
    for (let i = 0; i < 3; i++) {
      let k = 9 + 5 * i + Math.sin(t * 1.35 + i) * 4
      let page = (z) => range(19, (j) => pt((j / 18) * 0.95, k * Math.sin((j / 18) * Math.PI * 0.92), z))
      paint(c, ribbon(page(-80), page(78)), '#fff0fe', '#e5bbfb', 1.4)
      if (i === 2) for (let l = 0; l < 7; l++) stroke(c, page(60 - l * 16).slice(3, 15), '#b89dcc', 1)
    }
    const cover = ribbon(edge(-22, 86), edge(-146, 86))
    paint(c, cover, gradient('#140d32', '#39225b', '#241542', '#29124a', '#0c0924'), gold, 4)
    paint(c, ribbon(edge(-140, 86), edge(-148, 86)), gradient('#451675', '#8760bd', '#2e2154'), gold, 1)
    stroke(c, ribbon(edge(-31, 87, 0.068, 0.955), edge(-135, 87, 0.068, 0.955)), gold, 1.4, true)
    stroke(c, ribbon(edge(-36, 87, 0.088, 0.943), edge(-130, 87, 0.088, 0.943)), '#ab7a6b', 0.9, true)
    for (let a of [0, 1])
      for (let b of [0, 1]) {
        const U = a ? 0.966 : 0.058,
          Y = b ? -137 : -29
        paint(
          c,
          [
            pt(U, Y, 88),
            pt(U + (a ? -0.2 : 0.2), Y, 88),
            pt(U + (a ? -0.05 : 0.05), Y + (b ? 12 : -12), 88),
            pt(U, Y + (b ? 31 : -31), 88),
          ],
          gold,
        )
      }
    const center = pt(0.52, -83, 89)
    for (let r of [38, 30, 23])
      stroke(
        c,
        range(60, (i) =>
          pt(0.52 + (Math.cos((i * tau) / 60) * r) / 207, -83 + Math.sin((i * tau) / 60) * r, 89),
        ),
        r === 38 ? gold : '#c579ff',
        1.35,
        true,
      )
    for (let i = 0; i < 12; i++) {
      const angle = (i * tau) / 12
      stroke(
        c,
        [31, 36].map((r) => pt(0.52 + (Math.cos(angle) * r) / 207, -83 + Math.sin(angle) * r, 89)),
        gold,
        2,
      )
    }
    paint(
      c,
      range(16, (i) => {
        let r = i % 2 ? 8 : i % 4 ? 22 : 33
        return pt(0.52 + (Math.cos((i * tau) / 16) * r) / 207, -83 + Math.sin((i * tau) / 16) * r, 89)
      }),
      wire,
    )
    orb(c, ...center, 26, ['#fff9ff', '#b767ff88', '#6825ff00'])
    for (let s of [-1, 1]) stroke(c, [pt(0.52 + s * 0.2, -83, 89), pt(0.52 + s * 0.4, -83, 89)], gold, 2)
  }
  function jewel(t) {
    let upper = project(stone, 0, 47, 0),
      lower = project(stone, 0, -52, 0)
    let verts = range(6, (i) => [Math.sin((i * tau) / 6) * 24, 3, Math.cos((i * tau) / 6) * 24])
    let faces = verts
      .map((p, i) => [p, verts[(i + 1) % 6]])
      .sort((a, b) => a.reduce((v, p) => v + v3z(p), 0) - b.reduce((v, p) => v + v3z(p), 0))
    function v3z(p) {
      return v.set(...p).applyMatrix4(stone.matrixWorld).z
    }
    const ctr = project(stone, 0, 0, 0)
    orb(c, ...ctr, 103, ['#fff5ff', '#ec99ffb0', '#984aff45', '#603bff00'])
    for (let [p, q] of faces) {
      const a = project(stone, ...p),
        b = project(stone, ...q),
        k = 0.5 + 0.5 * Math.sin(t * 1.1 + (verts.indexOf(p) * tau) / 6)
      paint(
        c,
        [upper, a, b],
        grad(c, ...upper, ...a, '#fff', k > 0.72 ? '#f2caff' : '#bb65ff', '#6d1fcf'),
        '#fff3ff',
        1,
      )
      paint(
        c,
        [lower, a, b],
        grad(c, ...lower, ...a, '#fffaff', '#cf72ff', k < 0.7 ? '#8539ff' : '#f5defd'),
        '#fff3ff',
        1,
      )
    }
    orb(c, ...ctr, 24, ['#fff', '#e6a6ff66', '#af38fe00'])
  }
  // Faceted relics in local space. Each face is shaded before perspective projection.
  function relicMesh(kind, t, x, y) {
    const pt = (...p) => project(book, ...p),
      mesh = []
    const silver = ['#fffdff', '#e2beff', '#ad64fc', '#5d22ba', '#f2ddff']
    const brass = ['#fffbfb', '#cfb0cc', '#845b86', '#fff9fb', '#d9bde2']
    const obsidian = ['#7d549a', '#33195e', '#1d103e', '#100b26', '#673d8a']
    function face(points, colors, j, ink = '#fbdbff') {
      const depth =
        points.reduce((s, p) => s + v.set(...p).applyMatrix4(book.matrixWorld).z, 0) / points.length
      const a = points.map((p) => pt(...p))
      mesh.push({ a, depth, colors, j, ink })
    }
    const lathe = (path, N = 8, twist = 0, tilt = 0, dx = 0, dy = 0) => {
      const layers = path.map(([h, r]) =>
        range(N, (i) => {
          const a = twist + (tau * i) / N,
            u = Math.cos(a) * r
          return [
            u * Math.cos(tilt) + h * Math.sin(tilt) + dx,
            h * Math.cos(tilt) - u * Math.sin(tilt) + dy,
            Math.sin(a) * r,
          ]
        }),
      )
      for (let j = 1; j < layers.length; j++) {
        const color = path[j][2] || silver
        for (let i = 0; i < N; i++) {
          let k = (i + 1) % N
          face(
            [layers[j - 1][i], layers[j - 1][k], layers[j][k], layers[j][i]],
            color,
            i,
            color === brass ? '#ffeffa' : color === obsidian ? '#bc8adc' : '#f0d5ff',
          )
        }
      }
    }
    const radial = (rad, angle, z = 0) => [rad * Math.cos(angle), rad * Math.sin(angle), z]
    const circle = (...args) => pt(...radial(...args))
    const orbit = (r, a) =>
      stroke(
        c,
        range(72, (i) => circle(r, (i * tau) / 72, 28 * Math.sin((i * tau) / 72 + a))),
        '#fff1fa',
        1.8,
        true,
      )
    orb(c, x, y, 226, ['#fffaff', '#b875ff88', '#7331ee00'])
    if (kind === 'blade') {
      lathe(
        [
          [-207, 0],
          [-188, 18, brass],
          [-181, 10, brass],
          [-78, 11, obsidian],
          [-63, 26, brass],
          [-47, 23, brass],
          [-35, 35],
          [182, 17],
          [309, 0],
        ],
        6,
        t * 0.12,
      )
      for (let h = -178; h < -80; h += 16)
        lathe(
          [
            [h, 13],
            [h + 6, 13, brass],
          ],
          6,
          t * 0.12,
        )
      for (const sign of [-1, 1])
        lathe(
          [
            [-5, 9],
            [41, 22, brass],
            [99, 0, brass],
          ],
          5,
          0,
          sign * 1.15,
          0,
          -68,
        )
      lathe([
        [-100, 0],
        [-64, 24],
        [-24, 0],
      ])
    } else if (kind === 'lantern') {
      lathe(
        [
          [-116, 0],
          [-97, 35, brass],
          [-83, 43, obsidian],
          [-72, 59, brass],
          [-44, 69],
          [37, 69],
          [75, 54],
          [87, 69, obsidian],
          [101, 41, brass],
          [118, 13, obsidian],
          [132, 0, brass],
        ],
        12,
        t * 0.37,
      )
      for (let h = -41; h <= 43; h += 21)
        lathe(
          [
            [h, 70],
            [h + 3, 70, brass],
          ],
          12,
          t * 0.37,
        )
      lathe(
        [
          [-178, 12],
          [-143, 3, brass],
          [-114, 4, brass],
        ],
        6,
        t * 0.37,
      )
      stroke(
        c,
        range(41, (i) => pt(30 * Math.cos((i * tau) / 40), 127 + 31 * Math.sin((i * tau) / 40), 0)),
        '#fff2fc',
        4,
        true,
      )
    } else if (kind === 'stone' || kind === 'ice') {
      const crystal = [
        [-82, 0],
        [-41, 33],
        [63, 33],
        [141, 0],
      ]
      for (let i = -2; i <= 2; i++) {
        const r = 1 - Math.abs(i) * 0.21
        lathe(
          crystal.map(([h, d]) => [h * r, d * r]),
          6,
          t * 0.76,
          i * 0.49,
          i * 37,
          -Math.abs(i) * 16,
        )
      }
      if (kind === 'stone')
        lathe([
          [-172, 11],
          [-164, 16, brass],
          [-74, 17, obsidian],
          [-62, 45, brass],
          [-38, 0, obsidian],
        ])
    } else if (kind === 'bloom') {
      for (let j = 3; j >= 1; j--)
        for (let i = 0; i < j * 4; i++) {
          let a = (i * tau) / (j * 4) + t * 0.19 * (j % 2 ? 1 : -1),
            r = 40 * j
          const petal = (d, b, z) => [Math.cos(a + b) * r * d, Math.sin(a + b) * r * d, 33 - j * 26 + z]
          const top = petal(1, 0, 30),
            base = petal(0.19, 0.2, -6),
            mid = petal(0.75, 0, 54)
          for (const s of [-1, 1])
            face([base, petal(0.73, s * 0.36, 34), top, mid], j === 2 ? obsidian : silver, 3 + s)
        }
    } else if (kind === 'moon') {
      for (let j = 0; j < 48; j++) {
        const points = [j, j + 1].map((i) => {
          const a = 0.48 + (i / 48) * 5.32,
            r = Math.sin((i / 48) * Math.PI) * 48
          return [
            [121 * Math.cos(a), 121 * Math.sin(a), 0],
            [(121 - r) * Math.cos(a), (121 - r) * Math.sin(a), 22],
            [(121 - r * 1.64) * Math.cos(a), (121 - r * 1.64) * Math.sin(a), 0],
          ]
        })
        for (let k = 0; k < 2; k++)
          face(
            [points[0][k], points[1][k], points[1][k + 1], points[0][k + 1]],
            k ? obsidian : silver,
            k + Math.floor(j / 12),
          )
      }
    } else if (kind === 'sun' || kind === 'orb') {
      for (let r of [82, 87, 122]) orbit(r, t * 0.72)
      for (let j = 0; j < 16; j++) {
        const a = t * 0.18 + (j * tau) / 16
        if (kind === 'sun')
          face(
            [
              radial(86, a - 0.16),
              radial(j % 2 ? 126 : 158, a),
              radial(86, a + 0.16),
              radial(61, a, 22),
            ],
            brass,
            j,
          )
        else {
          const pos = circle(122, a, 30 * Math.sin(2 * a))
          orb(c, ...pos, 11, ['#fff', '#dcadff00'])
        }
      }
    }
    mesh.sort((a, b) => a.depth - b.depth)
    for (const { a, j, colors, ink } of mesh) {
      paint(
        c,
        a,
        grad(c, ...a[0], ...a[2], colors[j % 5], colors[(j + 1) % 5], colors[(j + 3) % 5]),
        ink,
        0.95,
      )
    }
    if (['sun', 'orb', 'bloom', 'lantern', 'moon'].includes(kind)) {
      const r = kind === 'orb' ? 74 : kind === 'sun' ? 65 : kind === 'bloom' ? 33 : 27
      orb(c, x, y, r * 1.6, ['#fff9ed', '#fcd0ff9e', '#cf5eff00'])
      if (kind === 'orb' || kind === 'sun') {
        c.save()
        c.beginPath()
        c.arc(x, y, r, 0, tau)
        c.clip()
        orb(c, x, y, r * 1.06, ['#fff', '#e2c3ff', '#7121d3', '#c094ff', '#ffffff'])
        orb(c, x - r * 0.32, y - r * 0.44, r * 0.39, ['#fff', '#fff7ff00'])
        c.restore()
      }
      jewel(t)
    }
  }
  function draw(t, px = 0, py = 0, flash = 0, kind = 'book') {
    let width = Math.min(
      1750,
      Math.max(720, Math.floor(canvas.clientWidth * Math.min(2, devicePixelRatio))),
    )
    if (canvas.width !== width) {
      canvas.width = width
      canvas.height = Math.round((width * 940) / 900)
    }
    c.setTransform(width / 900, 0, 0, width / 900, 0, 0)
    c.clearRect(0, 0, 900, 940)
    c.lineJoin = 'round'
    let bx = -154 + px * 24,
      by = -239 + Math.sin(t * 1.5) * 7 + py * 12
    book.position.set(bx, by, 12)
    book.rotation.set(
      0.22 + 0.028 * Math.sin(t) + py * 0.085,
      -0.12 + Math.sin(t * 0.6) * 0.087 + px * 0.18,
      -0.091 + Math.cos(t) * 0.024,
    )
    stone.position.set(bx - 6, by + 150 + Math.cos(t * 1.6) * 9, 25)
    stone.rotation.set(0.13, t * 1.1, Math.sin(t) * 0.06)
    if (kind !== 'book') {
      book.position.x -= kind === 'blade' ? 3 : 46
      book.position.y += kind === 'blade' ? 30 : 54
      book.rotation.z = kind === 'blade' ? 0.83 : kind === 'moon' ? 0.56 : 0.07
      book.rotation.z += 0.06 * Math.sin(t * 0.8)
      book.rotation.y += 0.28 * Math.sin(t * 0.73)
      stone.position.copy(book.position)
      stone.position.z = 39
      stone.scale.setScalar(kind === 'bloom' || kind === 'lantern' ? 0.52 : 0.86)
    } else stone.scale.setScalar(1)
    root.updateMatrixWorld(true)
    let [x, y] = project(book, 0, 0, 0)
    orb(c, x, y - 54, 255, ['#fbdfff', '#b34aff99', '#830aff36', '#6c24ff00'])
    if (kind === 'book') {
      for (let i = 0; i < 3; i++) {
        c.save()
        c.translate(x, y - 72 - i * 26)
        c.scale(1, 0.2)
        c.rotate(t * 0.13 * (i % 2 ? 1 : -1))
        let rad = 125 - i * 19
        stroke(
          c,
          range(90, (j) => [Math.cos((j * tau) / 90) * rad, Math.sin((j * tau) / 90) * rad]),
          '#f8c6ffae',
          3,
          true,
        )
        stroke(
          c,
          range(7, (j) => [Math.cos((j * 2 * tau) / 7) * rad, Math.sin((j * 2 * tau) / 7) * rad]),
          '#f8c6ff8c',
          2,
          true,
        )
        c.restore()
      }
      volume(-1, t)
      volume(1, t)
      const spine = (a, b) => project(book, a, b, 92)
      paint(
        c,
        [spine(-10, -21), spine(10, -21), spine(10, -151), spine(-10, -151)],
        '#4d2380',
        gold,
        2.3,
      )
      for (let i of [31, 40, 127, 137]) stroke(c, [spine(-10, -i), spine(10, -i)], gold, 3)
      orb(c, x, y - 17, 89, ['#fff', '#e6adff9e', '#a92bff00'])
      jewel(t)
    } else relicMesh(kind, t, x, y)
    c.globalCompositeOperation = 'lighter'
    for (const [a, b, f, j] of particles) {
      const phase = (t * (0.08 + 0.12 * f) + b) % 1
      let rad = 15 + a * (132 + phase * 130)
      let X = x + Math.cos(a * 26 + t * (j + 0.33)) * rad,
        Y = y + 35 - phase * 335 + Math.sin(a * 26 + t * (j + 0.33)) * rad * 0.32
      c.globalAlpha = Math.sin(phase * Math.PI) * 0.91
      if (j > 0.73) orb(c, X, Y, 11 * f + 2, ['#ffffffec', '#bb59ff00'])
      c.fillStyle = f > 0.52 ? (kind === 'book' ? '#ffc76e' : '#fff4fe') : '#ebd3ff'
      c.beginPath()
      if (kind === 'bloom' || kind === 'lantern')
        c.ellipse(X, Y, j * 11 + 1, f * 3 + 1, a * 9 + t * 1.8, 0, tau)
      else if (kind === 'blade') c.ellipse(X, Y, 1, 12 * f, 0.58, 0, tau)
      else if (kind === 'orb') {
        c.arc(X, Y, 1 + f * 7, 0, tau)
        c.strokeStyle = '#fff9ff9e'
        c.lineWidth = 1
        c.stroke()
        c.globalAlpha *= 0.21
      } else c.arc(X, Y, 0.55 + f * 1.64, 0, 7)
      c.fill()
    }
    c.globalAlpha = 1
    // Wind carries material outside the spell in two depth layers.
    if (kind !== 'book') {
      for (let i = 0; i < 35; i++) {
        const [a, b, f, j] = particles[i],
          u = (b + t * (0.04 + 0.052 * f)) % 1
        const hot = kind === 'blade' || kind === 'lantern',
          leaves = kind === 'stone' || kind === 'bloom'
        const X = 450 + (i % 2 ? 1 : -1) * (196 + a * 223) + Math.cos(t * 0.84 + i) * 49,
          Y = (hot ? 1 - u : u) * 890
        const r = 2 + 7 * f
        c.globalAlpha = (0.3 + j * 0.6) * Math.sin(u * Math.PI)
        c.fillStyle = '#ffeaff'
        if (leaves || hot) {
          c.beginPath()
          c.ellipse(X, Y, r * 0.4, r * 1.3, leaves ? u * 13 + i : 0.53, 0, tau)
          c.fill()
        } else if (kind === 'orb') {
          c.beginPath()
          c.arc(X, 890 - Y, r, 0, tau)
          c.lineWidth = 1.7
          c.strokeStyle = '#ffe9ffcc'
          c.stroke()
          orb(c, X - r * 0.44, 890 - Y - r * 0.47, r * 0.48, ['#fff', '#fff0'])
        } else {
          for (let k = 0; k < (kind === 'ice' ? 3 : 2); k++) {
            const angle = (k * Math.PI) / (kind === 'ice' ? 3 : 2) + t * 0.34 + i
            const dx = Math.cos(angle) * r,
              dy = Math.sin(angle) * r
            stroke(
              c,
              [
                [X - dx, Y - dy],
                [X + dx, Y + dy],
              ],
              '#fff2ff',
              1.75,
            )
          }
        }
        orb(c, X, kind === 'orb' ? 890 - Y : Y, r * 1.9, ['#ebbcff82', '#924bff00'])
      }
    }
    c.globalAlpha = 1
    if (flash > 0) orb(c, x, y - 126, 267 * flash, ['#fff5ff', '#eeafffbb', '#a451ff55', '#9734ff00'])
    c.globalCompositeOperation = 'source-over'
  }
  return draw
}
