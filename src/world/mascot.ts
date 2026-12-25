import {
  group,
  box,
  ball,
  tube,
  pi,
  red,
  dark,
  paint,
  gold,
  mesh,
  batch,
  type Parent,
} from './primitives'
import { Shape, ExtrudeGeometry, MathUtils } from 'three'

function emblem(p: Parent) {
  const shape = new Shape()
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? 0.091 : 0.046,
      a = (i * pi) / 5
    const x = r * Math.sin(a),
      y = r * Math.cos(a)
    if (i === 0) shape.moveTo(x, y)
    else shape.lineTo(x, y)
  }
  shape.closePath()
  mesh(
    p,
    new ExtrudeGeometry(shape, {
      depth: 0.014,
      bevelSize: 0.004,
      bevelThickness: 0.004,
      bevelSegments: 1,
    }),
    gold,
    0,
    0.626,
    0.414,
  ).rotation.x = -0.22
}

export function mascot(parent: Parent) {
  const body = group(parent, -0.05, 2.01, 0.24)
  const shell = paint('#72b641', 0.38),
    chest = paint('#f9e69c'),
    cheek = '#ff8967'
  const apron = '#174f50'
  ball(body, shell, 0.57, 0.57, 0.42, 0, 0.18, 0.045, 32)
  ball(body, apron, 0.48, 0.5, 0.41, 0, 0.1, 0.09, 24)
  for (const side of [-1, 1]) {
    ball(body, shell, 0.21, 0.2, 0.42, side * 0.51, 0.13, 0.31).rotation.y = -side * 0.1
    ball(body, shell, 0.212, 0.126, 0.19, side * 0.48, 0.08, 0.7)
    for (let i = -1; i <= 1; i++)
      ball(body, shell, 0.067, 0.066, 0.117, side * 0.48 + i * 0.114, 0.055, 0.829 - 0.032 * Math.abs(i))
    box(body, '#1b6352', 0.099, 0.29, 0.12, 0.34 * side, 0.29, 0.362, 0.04).rotation.z = 0.3 * side
    ball(body, gold, 0.035, 0.035, 0.02, side * 0.314, 0.267, 0.445)
  }
  batch(body)
  const head = group(body, 0, 0.73, 0.095)
  // Deliberately low, wide ceramic cheeks. A different arc for the jaw keeps the smile legible in profile.
  ball(head, shell, 0.796, 0.519, 0.527, 0, 0, 0, 44)
  ball(head, chest, 0.634, 0.224, 0.424, 0, -0.276, 0.054, 44)
  const eyes: Parent[] = []
  for (const side of [-1, 1]) {
    ball(head, shell, 0.298, 0.338, 0.286, side * 0.429, 0.302, 0.019, 28)
    const eye = group(head, side * 0.44, 0.307, 0.338)
    eye.rotation.y = side * 0.32
    ball(eye, '#fff3d7', 0.198, 0.218, 0.1, 0, 0, 0, 28)
    ball(eye, paint('#26160d', 0.203), 0.126, 0.157, 0.073, -0.005, 0.005, 0.07, 24)
    ball(eye, '#fff8dc', 0.041, 0.042, 0.019, -0.04, 0.067, 0.138)
    ball(eye, '#fff8dc', 0.015, 0.015, 0.011, 0.041, -0.033, 0.145)
    eyes.push(eye)
    ball(head, cheek, 0.115, 0.06, 0.033, 0.505 * side, -0.021, 0.394, 20).rotation.y = side * 0.54
    ball(head, '#3e6322', 0.022, 0.024, 0.012, 0.076 * side, 0.035, 0.523)
  }
  const smile: [number, number, number][] = []
  for (let i = -10; i <= 10; i++) {
    const u = i * 0.032
    smile.push([u, -0.153 + 0.68 * u * u, 0.512 - 0.38 * u * u])
  }
  tube(head, dark, 0.022, smile, 24)
  for (const end of [smile[0], smile[20]]) ball(head, dark, 0.023, 0.023, 0.023, ...end)
  const cap = group(head, -0.022, 0.121, -0.054)
  cap.scale.set(0.86, 0.925, 0.91)
  cap.rotation.z = 0.13
  cap.rotation.y = -0.21
  ball(cap, paint(red, 0.61), 0.561, 0.323, 0.438, 0, 0.51, -0.022, 36)
  ball(cap, '#ba2316', 0.525, 0.056, 0.334, 0, 0.491, 0.318, 36).rotation.x = -0.092
  ball(cap, red, 0.069, 0.046, 0.069, 0, 0.83, -0.022)
  for (const s of [-1, 1])
    tube(cap, '#cd2919', 0.009, [
      [0, 0.835, 0],
      [0.17 * s, 0.79, 0.15],
      [0.308 * s, 0.69, 0.243],
      [0.38 * s, 0.52, 0.305],
    ])
  emblem(cap)
  let last = -20
  return {
    head,
    body,
    greet(now: number) {
      last = now
    },
    update(time: number, t: number, dx: number, dy: number, reduced: boolean, animate: boolean) {
      const nod = reduced ? 0 : Math.sin(Math.PI * MathUtils.clamp((time - last) * 1.6, 0, 1))
      const blink = reduced || !animate ? 0 : Math.pow(Math.max(0, Math.cos(time * 1.45 + 2)), 220)
      for (const e of eyes) e.scale.y = 1 - blink * 0.95
      head.rotation.y = 0.36 - 0.24 * MathUtils.smoothstep(t, 0, 0.26) + dx * 2
      head.rotation.x = -0.1 + dy + nod * 0.33
      head.rotation.z = reduced ? -0.046 : -0.043 + Math.sin(time * 1.3) * 0.027
      head.position.y = 0.75 + (reduced ? 0 : Math.sin(time * 2.2) * 0.014)
    },
  }
}
