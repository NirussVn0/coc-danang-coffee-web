import * as T from 'three'
import {
  pi,
  box,
  mesh,
  paint,
  red,
  ivory,
  dark,
  wood,
  metal,
  group,
  cyl,
  ball,
  rod,
  tube,
  ring,
  batch,
  shade,
  draw,
  decal,
  type Parent,
} from './primitives'
import { mascot } from './mascot'
import { makeCounter } from './drinks'
const trim = '#ffc25d',
  cream = '#ffedbd'
const bronze = paint('#b67037', 0.32, 0.46)
const enamel = paint('#047575', 0.36, 0.06)
const tire = paint('#372120', 0.81)
function wheel(p: Parent, x: number, z: number) {
  const w = group(p, x, 0.628, z)
  w.rotation.x = pi / 2
  ring(w, tire, 0.544, 0.082, 0, 0, 0, 48)
  ring(w, bronze, 0.472, 0.025, 0, 0, 0, 48)
  ring(w, '#241311', 0.542, 0.012, 0, 0.081, 0, 48)
  ring(w, ivory, 0.497, 0.012, 0, 0.062, 0, 48)
  for (let i = 0; i < 16; i++) {
    const a = (i * pi) / 8
    rod(w, metal, 0.012, [0, 0, 0], [0.475 * Math.cos(a), 0, 0.475 * Math.sin(a)], 6)
  }
  cyl(w, bronze, 0.112, 0.2)
  cyl(w, trim, 0.081, 0.024, 0, 0.114)
  cyl(w, dark, 0.036, 0.026, 0, 0.133)
  shade(p, x, 0, z, 0.97, 0.49, 0.9)
}
function canopy(parent: Parent) {
  const p = group(parent, 0, 4.05, 0)
  const N = 11,
    width = 4.94,
    sw = width / N
  // Striped textile, individually curved scallops and a rolled hem.
  const cloth = [paint('#e6331c', 0.82), paint('#ffefc4', 0.86)]
  const profile = [
    [-1.38, 0.13],
    [-1.34, 0.19],
    [-0.46, 0.646],
    [0, 0.82],
    [0.46, 0.646],
    [1.34, 0.19],
    [1.38, 0.13],
  ]
  for (let i = 0; i < N; i++) {
    const x = (i - N / 2 + 0.5) * sw
    const path = new T.Shape()
    path.moveTo(-1.4, 0.08)
    path.lineTo(-1.4, 0.16)
    path.quadraticCurveTo(-0.64, 0.6, -0.13, 0.804)
    path.quadraticCurveTo(0, 0.852, 0.13, 0.804)
    path.quadraticCurveTo(0.64, 0.6, 1.4, 0.16)
    path.lineTo(1.4, 0.08)
    path.quadraticCurveTo(0.64, 0.52, 0.13, 0.724)
    path.quadraticCurveTo(0, 0.77, -0.13, 0.724)
    path.quadraticCurveTo(-0.64, 0.52, -1.4, 0.08)
    const roof = mesh(
      p,
      new T.ExtrudeGeometry(path, {
        depth: sw - 0.016,
        bevelSegments: 2,
        bevelSize: 0.014,
        bevelThickness: 0.011,
        curveSegments: 7,
      }),
      cloth[i % 2],
      x - sw / 2 + 0.008,
      0,
      0,
    )
    roof.rotation.y = pi / 2
    for (const s of [-1, 1]) {
      const sc = new T.Shape()
      sc.moveTo(-sw * 0.5 + 0.009, 0.14)
      sc.lineTo(sw * 0.5 - 0.009, 0.14)
      sc.lineTo(sw * 0.5 - 0.009, -0.042)
      sc.bezierCurveTo(sw * 0.45, -0.303, -sw * 0.45, -0.303, -sw * 0.5 + 0.009, -0.042)
      const flap = mesh(
        p,
        new T.ExtrudeGeometry(sc, {
          depth: 0.038,
          bevelSegments: 2,
          bevelSize: 0.012,
          bevelThickness: 0.014,
          curveSegments: 10,
        }),
        cloth[i % 2],
        x,
        0,
        s * 1.391 - 0.019,
      )
      flap.rotation.x = -0.047 * s
    }
  }
  const side = new T.Shape()
  side.moveTo(-1.38, 0.1)
  for (const [x, y] of profile) side.lineTo(x, y - 0.029)
  side.lineTo(1.38, -0.015)
  side.lineTo(-1.38, -0.015)
  for (const s of [-1, 1]) {
    mesh(
      p,
      new T.ExtrudeGeometry(side, {
        depth: 0.035,
        bevelSize: 0.014,
        bevelThickness: 0.014,
        bevelSegments: 1,
      }),
      red,
      s * 2.427,
      0,
      0,
    ).rotation.y = pi / 2
    rod(p, bronze, 0.048, [s * 2.46, 0, -1.39], [s * 2.46, 0, 1.39])
    for (let i = 0; i < 6; i++)
      box(p, cloth[i % 2], 0.052, 0.214, 0.448, s * 2.453, 0.014, (i - 2.5) * 0.46, 0.025)
    for (const end of [-1, 1]) ball(p, trim, 0.066, 0.066, 0.066, s * 2.46, 0.076, end * 1.399)
  }
  box(p, dark, 4.84, 0.124, 2.58, 0, 0.049, 0, 0.04)
  rod(p, bronze, 0.035, [-2.48, 0.829, 0], [2.48, 0.829, 0])
  for (let i = 0; i < 9; i++) {
    const x = (i - 4) * 0.489
    const y = 4 * 0.02 - i * (8 - i) * 0.007 - 0.048
    cyl(p, bronze, 0.041, 0.099, x, y, 1.183)
    ball(p, paint('#ffda7c', 0.25), 0.064, 0.086, 0.064, x, y - 0.079, 1.183)
  }
}
function sign(p: Parent) {
  const arm = '#592a14'
  rod(p, arm, 0.041, [1.99, 3.74, 0.7], [2.99, 3.74, 0.7])
  rod(p, arm, 0.023, [2, 3.46, 0.7], [2.42, 3.74, 0.7])
  ball(p, trim, 0.064, 0.064, 0.064, 2.993, 3.74, 0.7)
  const face = group(p, 2.659, 3.15, 0.7)
  face.rotation.y = 0.177
  for (const s of [-1, 1]) rod(face, bronze, 0.02, [s * 0.16, 0.59, 0], [s * 0.16, 0.35, 0])
  cyl(face, red, 0.432, 0.124).rotation.x = pi / 2
  ring(face, trim, 0.383, 0.014, 0, 0, 0.065).rotation.x = 0
  const logo = draw(256, 256, (c) => {
    c.fillStyle = '#fff1cd'
    c.beginPath()
    c.moveTo(52, 110)
    c.lineTo(184, 110)
    c.bezierCurveTo(180, 158, 163, 183, 119, 183)
    c.bezierCurveTo(73, 183, 56, 155, 52, 110)
    c.fill()
    c.lineWidth = 11
    c.strokeStyle = '#fff1cd'
    c.lineCap = 'round'
    c.beginPath()
    c.moveTo(179, 123)
    c.bezierCurveTo(229, 107, 210, 162, 172, 159)
    c.stroke()
    c.beginPath()
    c.moveTo(53, 196)
    c.lineTo(191, 196)
    c.stroke()
    for (let x of [95, 123, 151]) {
      c.beginPath()
      c.moveTo(x, 91)
      c.bezierCurveTo(x - 18, 77, x + 18, 70, x, 54)
      c.stroke()
    }
  })
  decal(face, logo, 0.825, 0.825, 0, 0, 0.068)
}
export function makeShop(root: Parent, word: HTMLImageElement) {
  const shop = group(root, 0, 0, -0.24)
  const p = group(shop)
  for (const z of [-1, 1]) wheel(p, -1.274, z * 0.994)
  box(p, bronze, 3.8, 0.116, 1.744, 0, 0.538, 0, 0.04)
  box(p, enamel, 3.997, 1.317, 1.82, 0, 1.194, 0, 0.095)
  for (let s of [-1, 1]) {
    box(p, bronze, 0.091, 0.514, 0.092, 1.732, 0.29, s * 0.68, 0.02)
    cyl(p, dark, 0.08, 0.072, 1.732, 0.039, s * 0.68)
    shade(p, 1.732, 0, s * 0.68, 0.554, 0.44, 0.8)
    for (let z of [-1, 1]) {
      const x = s * 1.959
      box(p, trim, 0.082, 1.224, 0.07, x, 1.186, 0.874 * z, 0.015)
      rod(p, wood, 0.06, [x, 1.957, 0.8 * z], [x, 4.07, 0.8 * z])
      for (const y of [2.127, 3.875]) cyl(p, bronze, 0.074, 0.28, x, y, z * 0.8)
      cyl(p, trim, 0.076, 0.042, x, 2.259, z * 0.8)
      rod(p, bronze, 0.032, [x, 3.545, 0.803 * z], [x - s * 0.452, 4.007, 0.803 * z])
    }
  }
  box(p, bronze, 4.054, 0.055, 1.86, 0, 1.819, 0, 0.022)
  box(p, wood, 4.331, 0.174, 2.173, 0, 1.913, 0, 0.06)
  box(p, '#eea450', 4.378, 0.073, 2.209, 0, 1.99, 0, 0.029)
  box(p, trim, 4, 0.032, 1.832, 0, 0.605, 0, 0.014)
  box(p, trim, 4, 0.032, 1.832, 0, 1.73, 0, 0.014)
  for (let i = 0; i < 9; i++) box(p, '#126361', 0.064, 0.864, 0.106, 2, 1.14, (i - 4) * 0.175, 0.026)
  for (let i = 0; i < 7; i++) box(p, '#164d50', 0.048, 0.051, 1.048, 2.042, 1.48 - i * 0.104, 0, 0.025)
  tube(p, bronze, 0.046, [
    [1.988, 1.646, -0.622],
    [2.29, 1.645, -0.62],
    [2.387, 1.644, -0.49],
    [2.387, 1.644, 0.49],
    [2.29, 1.645, 0.62],
    [1.988, 1.646, 0.622],
  ])
  box(p, bronze, 2.357, 0.924, 0.076, 0.622, 1.171, 0.93, 0.037)
  box(p, cream, 2.297, 0.861, 0.052, 0.622, 1.171, 0.971, 0.025)
  for (let x of [-0.419, 1.664])
    for (let y of [0.828, 1.513]) ball(p, bronze, 0.023, 0.023, 0.02, x, y, 1)
  const plate = draw(840, 310, (c) => {
    c.drawImage(word, 186, 12, 468, 192)
    c.font = '700 48px "Be Vietnam Pro"'
    c.fillStyle = '#5a3122'
    c.textAlign = 'center'
    c.fillText('C À   P H Ê', 420, 269)
    c.fillStyle = '#d93420'
    c.font = '96px serif'
    for (const x of [106, 734]) c.fillText('✦', x, 166)
  })
  decal(p, plate, 2.235, 0.825, 0.622, 1.171, 1.002)
  canopy(p)
  sign(p)
  shade(p, 0, 0, 0, 5.86, 3.4, 0.9)
  shade(p, 0, 0, 0, 5.04, 2.67, 0.78)
  batch(p)
  const drinks = makeCounter(shop),
    frog = mascot(shop)
  return { drinks, frog }
}
