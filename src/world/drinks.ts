import { MeshPhysicalMaterial, MeshStandardMaterial, DoubleSide } from 'three'
import type { Drink } from '../menu'
import {
  ring,
  pi,
  group,
  ball,
  tube,
  box,
  lathe,
  red,
  paint,
  metal,
  ivory,
  dark,
  cyl,
  rod,
  jade,
  shade,
  batch,
  type Parent,
} from './primitives'

const glass = new MeshPhysicalMaterial({
  color: '#e2fffc',
  roughness: 0.14,
  transparent: true,
  opacity: 0.28,
  depthWrite: false,
  side: DoubleSide,
})
const shine = paint('#fffbea', 0.2)
const coffee = '#421404'
const icedCoffee = new MeshStandardMaterial({ roughness: 0.25 })
const milkLayer = new MeshStandardMaterial({ roughness: 0.42 })
export function cup(p: Parent, x: number, y: number, z: number, phin = false) {
  const cup = group(p, x, y, z)
  shade(cup, 0, 0, 0, 0.73, 0.65, 0.7)
  lathe(cup, glass, [
    [0, 0.01],
    [0.169, 0.01],
    [0.188, 0.037],
    [0.225, 0.56],
    [0.205, 0.56],
    [0.16, 0.06],
    [0, 0.06],
  ])
  ring(cup, shine, 0.215, 0.012, 0, 0.559)
  ring(cup, metal, 0.17, 0.011, 0, 0.038)
  const liquid = phin ? paint(coffee, 0.21) : icedCoffee
  const top = cyl(cup, liquid, 0.206, 0.334, 0, 0.296, 0, 0.177)
  const bottom = cyl(cup, phin ? coffee : milkLayer, 0.18, 0.093, 0, 0.085, 0, 0.17)
  ring(cup, '#dc822e', 0.197, 0.014, 0, 0.456)
  for (let i = 0; i < 13; i++) {
    const a = (2 * pi * i) / 13
    rod(
      cup,
      glass,
      0.012,
      [0.18 * Math.sin(a), 0.05, 0.18 * Math.cos(a)],
      [0.208 * Math.sin(a), 0.43, 0.208 * Math.cos(a)],
      6,
    )
  }
  if (phin) {
    lathe(cup, metal, [
      [0, 0.56],
      [0.26, 0.56],
      [0.265, 0.582],
      [0.163, 0.59],
      [0.19, 0.826],
      [0.206, 0.83],
      [0.2, 0.85],
      [0, 0.857],
    ])
    cyl(cup, dark, 0.043, 0.048, 0, 0.867)
    tube(cup, metal, 0.016, [
      [0.165, 0.794, 0],
      [0.274, 0.809, 0],
      [0.272, 0.731, 0],
      [0.17, 0.689, 0],
    ])
  } else {
    for (let i = 0; i < 4; i++) {
      const a = (i * pi) / 2
      const ice = box(
        cup,
        paint(i % 2 ? '#fab866' : '#ffda95', 0.12),
        0.165,
        0.123,
        0.14,
        0.107 * Math.sin(a),
        0.493,
        0.107 * Math.cos(a),
        0.025,
      )
      ice.rotation.set(i - 0.3, i + 0.3, i - 0.7)
    }
    rod(cup, ivory, 0.021, [0, 0.32, 0], [0.15, 0.838, 0.024])
    rod(cup, red, 0.022, [0.125, 0.755, 0.021], [0.15, 0.838, 0.024])
  }
  const foam = phin ? null : cyl(cup, '#fff3d8', 0.208, 0.055, 0, 0.524)
  if (foam) foam.castShadow = false
  return (recipe: Drink, cream: number) => {
    icedCoffee.color.set(recipe.color)
    milkLayer.color.set(recipe.base)
    const ratio = recipe.layer / 54
    const height = 0.424 * ratio
    bottom.visible = height > 0
    bottom.scale.y = height / 0.093
    bottom.position.y = 0.039 + height / 2
    top.scale.y = (0.424 - height) / 0.334
    top.position.y = 0.463 - (0.424 - height) / 2
    if (!foam) return
    foam.visible = cream > 0
    foam.scale.y = cream
  }
}
export function kettle(p: Parent, pouring = false) {
  const k = group(p),
    black = paint('#331f18', 0.38)
  if (!pouring) shade(k, 0, 0, 0, 1.25, 1.13, 0.9)
  lathe(k, metal, [
    [0, 0],
    [0.266, 0.013],
    [0.314, 0.052],
    [0.327, 0.12],
    [0.33, 0.224],
    [0.31, 0.297],
    [0.25, 0.396],
    [0.188, 0.431],
    [0, 0.431],
  ])
  ring(k, black, 0.291, 0.015, 0, 0.04)
  ring(k, metal, 0.322, 0.018, 0, 0.183)
  ring(k, metal, 0.218, 0.022, 0, 0.43)
  ball(k, metal, 0.201, 0.06, 0.201, 0, 0.448)
  cyl(k, black, 0.051, 0.094, 0, 0.515)
  ball(k, black, 0.069, 0.032, 0.069, 0, 0.556)
  tube(
    k,
    black,
    0.037,
    [
      [-0.27, 0.29, 0],
      [-0.345, 0.648, 0],
      [-0.23, 0.845, 0],
      [0.23, 0.845, 0],
      [0.345, 0.648, 0],
      [0.27, 0.29, 0],
    ],
    26,
  )
  tube(
    k,
    '#88421a',
    0.052,
    [
      [-0.229, 0.849, 0],
      [0, 0.879, 0],
      [0.229, 0.849, 0],
    ],
    10,
  )
  tube(k, metal, 0.066, [
    [0.258, 0.16, 0],
    [0.417, 0.216, 0],
    [0.501, 0.402, 0],
    [0.573, 0.504, 0],
    [0.65, 0.521, 0],
  ])
  cyl(k, dark, 0.058, 0.004, 0.653, 0.522, 0).rotation.z = -1.41
  ring(k, metal, 0.07, 0.012, 0.65, 0.521, 0).rotation.z = -1.41
  return k
}
function tin(p: Parent, x: number, y: number, z: number, color: string, straws = false) {
  const g = group(p, x, y, z)
  const r = 0.186
  cyl(g, color, r, 0.43, 0, 0.215)
  ring(g, metal, r, 0.018, 0, 0.42)
  ring(g, metal, r, 0.015, 0, 0.017)
  cyl(g, straws ? dark : metal, r, 0.014, 0, 0.425)
  if (!straws) {
    cyl(g, ivory, r + 0.001, 0.171, 0, 0.215)
    cyl(g, color, 0.047, 0.011, 0.028, 0.214, r).rotation.x = pi / 2
  } else {
    for (let j = 0; j < 6; j++) {
      const dx = (j - 2.5) / 10
      rod(
        g,
        j % 2 ? '#ffc96a' : '#fff2c6',
        0.019,
        [dx / 2, 0.418, 0.074 * Math.sin(j * 2)],
        [dx, 0.807 + 0.064 * Math.cos(j * 5), 0.149 * Math.sin(j * 2)],
        8,
      )
    }
  }
  shade(g, 0, 0, 0, 0.724, 0.664, 0.81)
}
export function makeCounter(shop: Parent) {
  const counter = group(shop, 0, 2.028, 0)
  const pot = kettle(counter)
  pot.position.set(1.291, 0, 0.361)
  pot.rotation.y = -0.39
  tin(counter, -1.58, 0, 0.11, red)
  tin(counter, -1.58, 0.437, 0.11, red)
  tin(counter, -1.17, 0, 0.04, jade, true)
  tin(counter, 1.688, 0, -0.411, red, true)
  cup(counter, -1.259, 0.001, 0.752, true)
  shade(counter, 0, 0.001, 0.428, 2, 1.34, 0.9)
  for (const s of [-1, 1]) shade(counter, 0.47 * s, 0.001, 0.768, 0.679, 0.533, 0.8)
  const glass = cup(counter, -0.794, 0.003, 0.697, false)
  batch(counter)
  return glass
}
