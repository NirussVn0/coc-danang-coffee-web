import * as T from 'three'
import type { Drink } from '../menu'
import {
  draw,
  ball,
  box,
  cyl,
  lathe,
  mesh,
  ring,
  tube,
  group,
  shade,
  pi,
  tau,
  paint,
  ivory,
  batch,
  type Parent,
} from './primitives'
import { liquid, glassWall, brushedSteel } from './shaders'
import { kettle } from './drinks'
const { smoothstep, clamp } = T.MathUtils
function filter(p: Parent, plate: Parent, lid: Parent) {
  const steel = paint('#dcd5c8', 0.31, 0.85)
  const brushed = brushedSteel()
  const inside = paint('#5f4438', 0.43, 0.67)
  lathe(
    p,
    brushed,
    [
      [0, -3.47],
      [2.56, -3.47],
      [2.67, -3.39],
      [2.7, -3.28],
      [2.85, -0.692],
      [3.04, -0.485],
      [3.02, -0.42],
      [0, -0.296],
    ],
    0,
    0,
    0,
    96,
  )
  ring(p, steel, 2.705, 0.075, 0, -3.21, 0, 80)
  ring(p, steel, 2.763, 0.067, 0, -2.86, 0, 80)
  ring(p, steel, 2.859, 0.066, 0, -0.803, 0, 80)
  ring(p, steel, 2.838, 0.039, 0, -0.981, 0, 80)
  lathe(
    lid,
    steel,
    [
      [0, -0.52],
      [3.591, -0.52],
      [3.687, -0.475],
      [3.733, -0.392],
      [3.742, -0.279],
      [3.711, -0.207],
      [3.627, -0.171],
      [3.615, -0.244],
      [0, -0.244],
    ],
    0,
    0,
    0,
    96,
  )
  ring(lid, inside, 3.66, 0.022, 0, -0.445, 0, 96)
  lathe(
    plate,
    steel,
    [
      [0, -3.581],
      [3.194, -3.581],
      [3.496, -3.557],
      [3.965, -3.54],
      [4.077, -3.505],
      [4.126, -3.439],
      [4.099, -3.382],
      [4.044, -3.392],
      [3.98, -3.429],
      [2.55, -3.429],
      [0, -3.415],
    ],
    0,
    0,
    0,
    96,
  )
  cyl(plate, inside, 2.47, 0.048, 0, -3.607, 0, 2.47, 64)
  for (const y of [-1.35, -2.54]) {
    tube(p, steel, 0.117, [
      [2.721, y, 0],
      [3.1, y, 0],
      [3.316, y + 0.17, 0],
      [3.41, y + 0.23, 0],
    ])
    ball(p, steel, 0.185, 0.191, 0.19, 2.771, y, 0)
  }
  tube(
    p,
    paint('#872d17', 0.26),
    0.193,
    [
      [3.32, -1.16, 0],
      [3.97, -1.12, 0],
      [4.129, -1.293, 0],
      [4.129, -2.171, 0],
      [3.965, -2.327, 0],
      [3.32, -2.33, 0],
    ],
    26,
  )
  // Small ridges on the underside of the perforated plate.
  for (let i = 0; i < 4; i++) ring(plate, steel, 0.21 + i * 0.62, 0.037, 0, -3.626, 0, 56)
  batch(plate)
  batch(lid)
  batch(p)
}
function tumbler(p: Parent, word: HTMLImageElement) {
  const rim = paint('#dcd7bd', 0.21, 0.53)
  const glass = glassWall()
  const side = lathe(
    p,
    glass,
    [
      [2.587, -12.513],
      [2.686, -12.477],
      [2.774, -12.347],
      [3.54, -3.711],
      [3.526, -3.604],
    ],
    0,
    0,
    0,
    96,
  )
  side.castShadow = false
  side.renderOrder = 3
  ring(p, rim, 3.473, 0.083, 0, -3.644, 0, 100)
  ring(p, rim, 2.65, 0.113, 0, -12.411, 0, 96)
  ring(p, rim, 2.679, 0.048, 0, -12.096, 0, 96)
  const base = new T.MeshStandardMaterial({
    color: '#fff4dc',
    metalness: 0.2,
    roughness: 0.23,
    opacity: 0.44,
    transparent: true,
  })
  cyl(p, base, 2.69, 0.35, 0, -12.288, 0, 2.655, 96)
  for (let i = 0; i < 25; i++) {
    const a = (tau * i) / 25
    tube(
      p,
      glass,
      0.098,
      [
        [2.67 * Math.sin(a), -12.27, 2.67 * Math.cos(a)],
        [2.821 * Math.sin(a), -11.1, 2.821 * Math.cos(a)],
        [2.906 * Math.sin(a), -10.041, 2.906 * Math.cos(a)],
      ],
      3,
    )
  }
  const badge = group(p)
  const map = draw(568, 235, (ctx) => {
    ctx.drawImage(word, 0, 0, 568, 235)
    ctx.globalCompositeOperation = 'source-in'
    ctx.fillStyle = '#fff2ce'
    ctx.fillRect(0, 0, 568, 235)
  })
  map.colorSpace = T.SRGBColorSpace
  map.needsUpdate = true
  map.anisotropy = 4
  const mark = new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false })
  const lettering = mesh(
    badge,
    new T.CylinderGeometry(3.321, 3.133, 1.618, 48, 1, true, -0.69, 1.38),
    mark,
    0,
    -7.696,
    0,
  )
  lettering.castShadow = false
  lettering.renderOrder = 9
  const ceramic = paint('#a22211', 0.28)
  lathe(
    p,
    ceramic,
    [
      [0, -12.867],
      [3.07, -12.867],
      [3.356, -12.844],
      [3.933, -12.66],
      [4.371, -12.404],
      [4.51, -12.251],
      [4.48, -12.155],
      [4.372, -12.132],
      [3.66, -12.428],
      [3.13, -12.522],
      [0, -12.522],
    ],
    0,
    0,
    0,
    96,
  )
  ring(p, ivory, 4.43, 0.043, 0, -12.137, 0, 96)
  shade(p, 0, -12.532, 0, 8.891, 8.891, 0.81)
  return { badge, side, mark }
}

export function brewScene(root: Parent, word: HTMLImageElement) {
  const p = group(root),
    phin = group(p),
    cup = group(p)
  const plate = group(p),
    lid = group(p)
  filter(phin, plate, lid)
  const pot = kettle(p, true)
  pot.scale.setScalar(5)
  const stream = cyl(p, '#b2d9ce', 0.104, 1, 0, 0, 0)
  const grounds = cyl(phin, '#4e2b19', 2.82, 0.06, 0, -0.293, 0, 2.82, 64)
  const water = cyl(phin, '#bd7339', 2.77, 0.07, 0, -0.24, 0, 2.77, 64)
  const { badge, side, mark } = tumbler(cup, word)
  let lastRecipe: Drink | undefined
  const shader = liquid()
  const drink = mesh(cup, new T.CylinderGeometry(3.094, 2.635, 5.474, 80), shader, 0, -9.395, 0)
  drink.castShadow = false
  const foam = cyl(cup, '#fff1ce', 3.11, 0.68, 0, -6.38, 0, 3.06, 80)
  const froth = group(cup)
  for (let i = 0; i < 22; i++) {
    const a = (i * tau) / 22
    ball(
      froth,
      '#fff1ce',
      0.48,
      0.24 + 0.12 * Math.cos(i * 4),
      0.4,
      2.65 * Math.cos(a),
      -6.1,
      2.65 * Math.sin(a),
    )
  }
  batch(froth)
  const ice = group(cup)
  const cubes: T.Group[] = []
  const shell = new T.MeshStandardMaterial({
    color: '#ffefcf',
    metalness: 0.2,
    opacity: 0.43,
    roughness: 0.14,
    transparent: true,
    depthWrite: false,
  })
  const coreMaterial = new T.MeshStandardMaterial({
    color: '#faab61',
    roughness: 0.17,
    metalness: 0.38,
    transparent: true,
    depthWrite: false,
    opacity: 0.68,
  })
  for (let i = 0; i < 7; i++) {
    const a = (i * tau) / 7
    const chunk = group(
      ice,
      2.034 * Math.sin(a),
      -6.714 + 0.264 * Math.sin(i * 3.47),
      2.034 * Math.cos(a),
    )

    const cube = box(chunk, shell, 1.377, 1.194, 1.48, 0, 0, 0, 0.195)
    cube.rotation.set(0.45 * Math.sin(3 * a), a, 0.39 * Math.sin(2 * a))
    cube.renderOrder = 2
    const core = box(chunk, coreMaterial, 1.279, 1.14, 1.392, 0, -0.01, 0, 0.209)
    core.rotation.copy(cube.rotation)
    core.renderOrder = 1
    cubes.push(chunk)
  }
  const drop = lathe(
    cup,
    paint('#58250a', 0.16, 0.06),
    [
      [0, -0.373],
      [0.102, -0.36],
      [0.162, -0.332],
      [0.211, -0.294],
      [0.245, -0.231],
      [0.26, -0.161],
      [0.259, -0.102],
      [0.237, -0.017],
      [0.184, 0.111],
      [0.124, 0.23],
      [0.071, 0.347],
      [0.038, 0.44],
      [0, 0.554],
    ],
    0,
    -4,
    0,
    56,
  )
  const trail = group(cup)
  for (let i = 0; i < 2; i++)
    ball(
      trail,
      paint('#75310c', 0.21),
      0.044,
      0.069,
      0.044,
      Math.sin(i * 3) * 0.097,
      0.625 + 0.37 * i,
      0.125,
    )
  const splash = group(cup, 0, -6.662, 0)
  for (let i = 0; i < 9; i++) {
    const a = (i * tau) / 9 + 0.3
    const droplet = ball(
      splash,
      paint('#863403', 0.13),
      0.055,
      0.117,
      0.055,
      Math.sin(a),
      i % 2 ? 1.13 : 0.65,
      Math.cos(a),
      14,
    )
    droplet.rotation.z = -Math.sin(a) * 0.79
    droplet.rotation.x = Math.cos(a) * 0.79
  }
  const ripples = group(cup)
  const ripple = new T.MeshStandardMaterial({
    color: '#ffce85',
    roughness: 0.1,
    transparent: true,
    opacity: 0.76,
  })
  ring(ripples, ripple, 1, 0.034, 0, -6.625, 0, 72)
  ring(ripples, ripple, 0.64, 0.017, 0, -6.611, 0, 72)
  function update(
    t: number,
    clock: number,
    recipe: Drink,
    mix: number,
    swirl: number,
    reduced: boolean,
    assembly = 5,
    cream = 0,
    lessIce = false,
    river = false,
  ) {
    p.visible = t > 0.39
    if (!p.visible) return
    // One unit per piece; the last unit is the three-drop extraction.
    const assembled = t >= 0.453
    const lift = (step: number) => 2.7 * (1 - smoothstep(assembly, step - 1, step))
    // Show the first loose piece above the rim, not a preassembled filter.
    // The lid, cart, chamber and saucer lift together, continuously reversible on scroll.
    const removal = assembly === 5 ? smoothstep(t, 0.595, 0.94) : 0
    const raised = 30 * removal
    const onGlass = assembled && !river && removal < 1
    plate.visible = onGlass
    plate.position.y = lift(1) + raised
    phin.visible = onGlass && assembly > 1
    phin.position.y = lift(2) + raised
    grounds.visible = assembly < 4
    water.visible = assembly > 2.3 && assembly < 4
    water.scale.setScalar(smoothstep(assembly, 2.3, 2.9))
    lid.visible = onGlass && assembly > 3
    lid.position.y = lift(4) + raised
    const pour = smoothstep(assembly, 2, 2.32) - smoothstep(assembly, 2.76, 3)
    pot.visible = pour > 0
    stream.visible = pour > 0.68
    if (pot.visible) {
      const angle = 0.89 * pour
      pot.rotation.z = -angle
      pot.position.set(-4.2, 1.65 + 1.2 * (1 - pour), 0)
      const height = pot.position.y + 5 * (0.52 * Math.cos(angle) - 0.65 * Math.sin(angle)) + 0.24
      stream.scale.y = height
      stream.position.set(
        -4.2 + 5 * (0.65 * Math.cos(angle) + 0.52 * Math.sin(angle)),
        height / 2 - 0.24,
        0,
      )
    }
    cup.visible = assembled
    if (!cup.visible) return
    const fill = clamp(assembly - 4, 0, 1)
    const layer = recipe.layer / 54
    const level = Math.max(0.02, layer) * (1 - fill) + fill
    drink.scale.y = level
    drink.position.y = -12.132 + 2.737 * level
    ice.position.y = -5.474 * (1 - level)
    foam.visible = froth.visible = cream > 0 && fill === 1
    foam.scale.y = cream
    foam.position.y = -6.72 + 0.34 * cream
    froth.position.y = 0.68 * (cream - 1)
    badge.rotation.y = 0.464 * smoothstep(t, 0.72, 1)
    badge.visible = t > 0.829
    mark.opacity = smoothstep(t, 0.829, 0.868)
    const cycle = fill === 1 ? 1 : (fill * 3) % 1
    const d = clamp(cycle / 0.69, 0, 1)
    const surface = -6.66 + ice.position.y
    drop.position.y = -3.84 + (surface - 0.38 + 3.84) * d * d
    drop.scale.setScalar(0.53 + 0.48 * smoothstep(t, 0.6, 0.676))
    trail.position.y = drop.position.y
    trail.visible = d > 0.55 && d < 0.998
    drop.visible = assembly > 4 && d < 1
    trail.scale.setScalar(smoothstep(t, 0.685, 0.724))
    // Ballistic spray starts where the lower edge of the drop meets the drink.
    const expansion = clamp((cycle - 0.64) / 0.36, 0, 1)
    splash.position.y = surface
    ripples.position.y = ice.position.y
    const arc = 4 * expansion * (1 - expansion)
    splash.visible = expansion > 0 && expansion < 1
    splash.scale.set(0.16 + expansion * 1.58, arc, 0.16 + expansion * 1.58)
    splash.children.forEach((o) => {
      o.rotation.x = o.position.z * (0.91 - 1.8 * expansion)
      o.rotation.z = o.position.x * (1.8 * expansion - 0.91)
    })
    ripples.scale.set(Math.max(0.01, expansion * 2.6), 1, Math.max(0.01, expansion * 2.6))
    ripple.opacity = Math.sin(expansion * pi) * 0.92
    const phase = clock * (reduced ? 0 : 1)
    ice.rotation.y = 0.015 * Math.sin(phase) + swirl * tau
    cubes.forEach((o, i) => {
      o.visible = !lessIce || i % 2 === 0
      o.position.y =
        -6.714 +
        0.22 * Math.sin(i * 3.47) +
        Math.sin(i + phase) * 0.068 +
        0.165 * arc * Math.sin(8 * expansion + i)
    })
    const u = shader.uniforms
    u.time.value = phase
    if (lastRecipe !== recipe) {
      u.roast.value.set(recipe.color)
      u.baseColor.value.set(recipe.base)
      u.layer.value = layer
      lastRecipe = recipe
    }
    u.fill.value = fill
    u.mixAmount.value = mix
    u.spin.value = swirl
  }
  return { update, side, lid, plate }
}
