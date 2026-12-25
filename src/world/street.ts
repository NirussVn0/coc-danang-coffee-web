import * as T from 'three'
import {
  ivory,
  red,
  paint,
  jade,
  gold,
  dark,
  wood,
  pi,
  tau,
  group,
  box,
  cyl,
  lathe,
  rod,
  ball,
  ring,
  mesh,
  shade,
  batch,
  draw,
  decal,
  type Parent,
} from './primitives'
import { cup } from './drinks'

function random(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
}
function pavement(p: Parent) {
  const rnd = random(603)
  const paving = draw(1024, 1024, (c) => {
    c.fillStyle = '#b87d56'
    c.fillRect(0, 0, 1024, 1024)
    for (let i = 0; i < 14; i++)
      for (let j = 0; j < 14; j++) {
        const x = i * 75,
          y = j * 75
        c.fillStyle = '#ffddaa'
        c.beginPath()
        c.roundRect(x + 1, y + 1, 74, 74, 3)
        c.fill()
        c.fillStyle = ['#ecba89', '#e9b888', '#edba8b', '#f3c392', '#ecb581', '#e5b382'][
          Math.floor(rnd() * 6)
        ]
        c.beginPath()
        c.roundRect(x + 2, y + 2, 72.3, 72.3, 3)
        c.fill()
      }
    for (let i = 0; i < 17000; i++) {
      c.fillStyle = i % 2 ? '#7c41201c' : '#fff8d739'
      c.fillRect(rnd() * 1024, rnd() * 1024, rnd() * 2.9, rnd() * 2.9)
    }
  })
  const face = mesh(
    p,
    new T.CircleGeometry(3.58, 112),
    new T.MeshStandardMaterial({ map: paving, roughness: 0.89 }),
  )
  face.rotation.x = -pi / 2
  lathe(
    p,
    paint('#b85529', 0.47),
    [
      [0, -0.251],
      [3.55, -0.251],
      [3.622, -0.233],
      [3.646, -0.186],
      [3.65, -0.048],
      [3.598, 0],
      [3.567, 0],
      [3.565, -0.015],
      [0, -0.015],
    ],
    0,
    0,
    0,
    112,
  )
  ring(p, '#eeb474', 3.597, 0.042, 0, -0.026, 0, 112)
  ring(p, '#7b3823', 3.629, 0.017, 0, -0.179, 0, 112)
  for (let i = 0; i < 18; i++) {
    const a = tau * rnd(),
      r = 2.64 + rnd() * 0.79
    const x = r * Math.cos(a),
      z = r * Math.sin(a)
    const leaf = ball(p, i % 3 ? '#ffa72b' : '#75832b', 0.045, 0.009, 0.101, x, 0.014, z, 8)
    leaf.rotation.y = rnd() * pi
  }
}
function plant(p: Parent, x: number, z: number, scale: number, seed: number, blooms = false) {
  const rng = random(seed)
  const pot = group(p, x, 0, z)
  pot.scale.setScalar(scale)
  const base = blooms ? jade : '#ba4a22'
  lathe(pot, base, [
    [0, 0],
    [0.264, 0],
    [0.325, 0.058],
    [0.421, 0.514],
    [0.45, 0.533],
    [0.45, 0.642],
    [0.422, 0.672],
    [0.378, 0.672],
    [0.378, 0.58],
    [0, 0.58],
  ])
  cyl(pot, dark, 0.399, 0.019, 0, 0.607)
  ring(pot, blooms ? gold : '#fc8d43', 0.413, 0.019, 0, 0.421)
  ring(pot, blooms ? ivory : '#ffb057', 0.409, 0.012, 0, 0.384)
  shade(pot, 0, 0, 0, 1.6, 1.56, 0.85)
  shade(pot, 0, 0, 0, 0.94, 0.922, 0.93)
  const leaves = ['#317441', '#558529', '#1c6333', '#78a332', '#9fbf35'].map(
    (c) => new T.MeshStandardMaterial({ side: T.DoubleSide, color: c, roughness: 0.54 }),
  )
  for (let i = 0; i < 19; i++) {
    const a = tau * ((i * 0.382) % 1)
    const span = 0.24 + rng() * 0.74
    const height = 0.74 + 1.52 * (1 - span) + rng() * 0.78
    const leaf = group(pot, Math.sin(a) * 0.105, 0.61, Math.cos(a) * 0.105)
    leaf.rotation.y = a
    const pos: number[] = [],
      index: number[] = []
    const length = 0.108 + rng() * 0.16
    const start = 0.24 + rng() * 0.21
    const arc = (t: number) => [
      Math.sin(t * 1.9) * height - 0.52 * Math.pow(t, 5) * span,
      t * t * span,
    ]
    const [y, z0] = arc(start)
    rod(leaf, '#437428', 0.016, [0, 0, 0], [0, y, z0], 7)
    for (let j = 0; j <= 10; j++) {
      const v = j / 10
      const t = v * (1 - start) + start
      const [dy, dz] = arc(t)
      const w = Math.max(0.001, Math.pow(Math.sin(v * pi), 0.77)) * length
      const l = j * 3
      pos.push(-w, dy + 0.39 * w, dz - 0.24 * w, 0, dy, dz, w, dy + 0.2 * w, dz - 0.49 * w)
      if (j > 0)
        index.push(l - 3, l - 2, l, l, l - 2, l + 1, l - 2, l - 1, l + 1, l + 1, l - 1, l + 2)
    }
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
    g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array((pos.length / 3) * 2), 2))
    g.setIndex(index)
    g.computeVertexNormals()
    mesh(leaf, g, leaves[i % 5])
    if (blooms && i % 3 === 0) {
      const [dy, dz] = arc(0.87)
      for (let b = 0; b < 5; b++) {
        ball(
          leaf,
          b % 2 ? '#eb4160' : '#fb794e',
          0.118,
          0.126,
          0.129,
          0.133 * Math.sin(b * 5),
          dy + 0.1 + 0.11 * Math.cos(b * 5),
          dz + 0.083,
          9,
        )
      }
    }
  }
}
function stool(p: Parent, x: number, z: number, angle: number) {
  const st = group(p, x, 0, z)
  const plastic = paint('#df2615', 0.34)
  st.rotation.y = angle
  box(st, plastic, 0.799, 0.127, 0.799, 0, 0.765, 0, 0.056)
  box(st, '#941c13', 0.754, 0.038, 0.754, 0, 0.681, 0, 0.014)
  box(st, plastic, 0.763, 0.066, 0.763, 0, 0.651, 0, 0.025)
  box(st, '#661b13', 0.198, 0.005, 0.061, 0, 0.83, 0, 0.021)
  for (let s of [-1, 1]) {
    for (let v of [-1, 1]) {
      const leg = box(st, plastic, 0.128, 0.68, 0.128, 0.332 * s, 0.334, 0.332 * v, 0.02)
      leg.rotation.z = s * 0.123
      leg.rotation.x = -v * 0.123
      shade(st, 0.378 * s, 0, 0.378 * v, 0.369, 0.35, 0.77)
    }
    box(st, plastic, 0.676, 0.066, 0.082, 0, 0.216, 0.344 * s, 0.019)
    box(st, plastic, 0.082, 0.066, 0.676, 0.344 * s, 0.216, 0, 0.019)
  }
  shade(st, 0, 0, 0, 1.712, 1.682, 0.63)
  batch(st)
  return st
}
function table(p: Parent) {
  const table = group(p, -0.32, 0, 2.118)
  shade(table, 0, 0, 0, 2.36, 2.056, 0.74)
  const finish = paint('#077776', 0.32)
  for (let i = 0; i < 4; i++) {
    const x = Math.sin(pi * 0.5 * i + 0.6),
      z = Math.cos(pi * 0.5 * i + 0.6)
    rod(table, finish, 0.052, [x * 0.583, 0.028, z * 0.583], [x * 0.413, 0.873, z * 0.413])
    shade(table, x * 0.583, 0, z * 0.583, 0.27, 0.27, 0.7)
  }
  ring(table, finish, 0.477, 0.035, 0, 0.311)
  cyl(table, finish, 0.707, 0.123, 0, 0.871, 0, 0.707, 52)
  cyl(table, ivory, 0.678, 0.026, 0, 0.932, 0, 0.678, 52)
  ring(table, finish, 0.693, 0.024, 0, 0.931, 0, 52)
  ring(table, red, 0.61, 0.008, 0, 0.945, 0, 52)
  const glass = cup(table, -0.126, 0.947, 0.006)
  cyl(table, red, 0.119, 0.21, 0.327, 1.052, -0.074)
  cyl(table, ivory, 0.109, 0.031, 0.327, 1.157, -0.074)
  box(table, ivory, 0.147, 0.125, 0.026, 0.327, 1.234, -0.074, 0.009)
  shade(table, 0.327, 0.95, -0.074, 0.573, 0.472, 0.6)
  return glass
}
function board(p: Parent) {
  const frame = group(p, 2.478, 0, 1.076)
  frame.rotation.y = 0.21
  shade(frame, 0, 0, 0, 1.976, 1.49, 0.89)
  for (let s of [-1, 1]) {
    for (let z of [-1, 1])
      box(frame, wood, 0.089, 1.486, 0.084, 0.49 * s, 0.722, 0.216 * z, 0.019).rotation.x =
        -0.277 * z
    rod(frame, gold, 0.022, [s * 0.485, 0.508, -0.279], [s * 0.485, 0.508, 0.279])
  }
  const front = group(frame, 0, 0.846, 0.193)
  front.rotation.x = -0.271
  box(front, '#d08039', 1.094, 1.232, 0.087, 0, 0, 0, 0.032)
  box(front, '#123732', 0.973, 1.094, 0.051, 0, 0, 0.052, 0.018)
  const menu = draw(440, 500, (c) => {
    c.textAlign = 'center'
    c.fillStyle = '#ffcb64'
    c.font = '105px Lobster'
    c.fillText('Cà phê', 220, 119)
    c.fillStyle = '#fff7d7'
    c.font = '55px Lobster'
    ;['Đen đá', 'Sữa đá', 'Bạc xỉu', 'Cà phê muối'].forEach((name, i) =>
      c.fillText(name, 220, 228 + i * 73),
    )
    c.fillRect(67, 157, 306, 4)
  })
  decal(front, menu, 0.947, 1.066, 0, 0, 0.08)
  return frame
}
export function street(root: Parent) {
  const p = group(root)
  pavement(p)
  plant(p, -2.79, -0.107, 0.984, 331)
  plant(p, 2.377, -1.832, 1.141, 38, true)
  plant(p, -2.61, 0.851, 0.472, 43, true)
  const coffee = table(p)
  const menu = board(root)
  batch(menu)
  batch(p)
  stool(root, -1.639, 1.855, -0.115)
  const seat = stool(root, 0.932, 2.154, 0.27)
  return { menu, seat, coffee }
}
