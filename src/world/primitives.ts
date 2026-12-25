import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
export type Parent = T.Object3D
export type Paint = string | T.Material
export type XYZ = [number, number, number]
export const pi = Math.PI,
  tau = 2 * pi
export const ivory = '#ffebbd',
  red = '#dd301c',
  dark = '#41211a',
  jade = '#117773',
  gold = '#ef9a28',
  wood = '#aa5025'
const palette = new Map<string, T.Material>()
export function paint(color: string, roughness = 0.54, metalness = 0) {
  const key = color + roughness + '-' + metalness
  if (!palette.has(key)) palette.set(key, new T.MeshStandardMaterial({ color, roughness, metalness }))
  return palette.get(key)!
}
export const metal = paint('#dad5ca', 0.24, 0.78)
export function add<P extends Parent>(parent: Parent, obj: P, x = 0, y = 0, z = 0) {
  obj.position.set(x, y, z)
  parent.add(obj)
  return obj
}
export function group(p: Parent, x = 0, y = 0, z = 0) {
  return add(p, new T.Group(), x, y, z)
}
export function mesh(p: Parent, g: T.BufferGeometry, c: Paint, x = 0, y = 0, z = 0) {
  const m = add(p, new T.Mesh(g, typeof c === 'string' ? paint(c) : c), x, y, z)
  m.castShadow = m.receiveShadow = true
  return m
}
const shapes = new Map<string, T.BufferGeometry>()
function geo(id: string, make: () => T.BufferGeometry) {
  if (!shapes.has(id)) shapes.set(id, make())
  return shapes.get(id)!
}
export function box(p: Parent, c: Paint, w: number, h: number, d: number, x = 0, y = 0, z = 0, b = 0) {
  let g = geo([w, h, d, b].join(), () =>
    b ? new RoundedBoxGeometry(w, h, d, b > 0.09 ? 3 : 1, b) : new T.BoxGeometry(w, h, d),
  )
  return mesh(p, g, c, x, y, z)
}
export function ball(
  p: Parent,
  c: Paint,
  rx: number,
  ry: number,
  rz: number,
  x = 0,
  y = 0,
  z = 0,
  detail = 18,
) {
  let m = mesh(
    p,
    geo('s' + detail, () => new T.SphereGeometry(1, detail, Math.round(detail * 0.66))),
    c,
    x,
    y,
    z,
  )
  m.scale.set(rx, ry, rz)
  return m
}
export function cyl(p: Parent, c: Paint, r: number, h: number, x = 0, y = 0, z = 0, r2 = r, n = 32) {
  return mesh(
    p,
    geo('c' + [r, r2, h, n].join(), () => new T.CylinderGeometry(r, r2, h, n)),
    c,
    x,
    y,
    z,
  )
}
export function ring(p: Parent, c: Paint, r: number, t: number, x = 0, y = 0, z = 0, n = 32) {
  let m = mesh(
    p,
    geo('r' + [r, t, n].join(), () => new T.TorusGeometry(r, t, 8, n)),
    c,
    x,
    y,
    z,
  )
  m.rotation.x = pi / 2
  return m
}
export function rod(p: Parent, c: Paint, r: number, a: XYZ, b: XYZ, n = 12) {
  const v = new T.Vector3(...a),
    w = new T.Vector3(...b),
    center = v.clone().lerp(w, 0.5)
  const m = cyl(p, c, r, v.distanceTo(w), center.x, center.y, center.z, r, n)
  m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), w.sub(v).normalize())
  return m
}
export function tube(p: Parent, c: Paint, r: number, points: XYZ[], n = 16) {
  const curve = new T.CatmullRomCurve3(points.map((v) => new T.Vector3(...v)))
  return mesh(p, new T.TubeGeometry(curve, n, r, 8), c)
}
export function lathe(p: Parent, c: Paint, points: number[][], x = 0, y = 0, z = 0, n = 56) {
  return mesh(
    p,
    new T.LatheGeometry(
      points.map(([r, h]) => new T.Vector2(r, h)),
      n,
    ),
    c,
    x,
    y,
    z,
  )
}
export function draw(w: number, h: number, fn: (ct: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  fn(canvas.getContext('2d')!)
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  return map
}
export function decal(p: Parent, tex: T.Texture, w: number, h: number, x: number, y: number, z: number) {
  const part = mesh(
    p,
    new T.PlaneGeometry(w, h),
    new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }),
    x,
    y,
    z,
  )
  part.castShadow = part.receiveShadow = false
  return part
}
let soft: T.Texture
export function shade(p: Parent, x: number, y: number, z: number, w: number, d: number, opacity = 0.55) {
  soft ??= draw(128, 128, (ct) => {
    let g = ct.createRadialGradient(64, 64, 1, 64, 64, 64)
    g.addColorStop(0, '#391305')
    g.addColorStop(0.44, '#43140083')
    g.addColorStop(0.74, '#43140021')
    g.addColorStop(1, '#43200000')
    ct.fillStyle = g
    ct.fillRect(0, 0, 128, 128)
  })
  let m = decal(p, soft, w, d, x, y + 0.009, z)
  m.rotation.x = -pi / 2
  m.material.opacity = opacity
  return m
}
// Collapse stationary pieces sharing a surface into one draw call per finish.
export function batch(root: Parent) {
  const byMat = new Map<T.Material, T.Mesh[]>()
  root.updateWorldMatrix(true, true)
  const inv = root.matrixWorld.clone().invert()
  root.traverse((o) => {
    if (
      !(o instanceof T.Mesh) ||
      o.material.transparent ||
      o instanceof T.InstancedMesh ||
      !o.castShadow
    )
      return
    const list = byMat.get(o.material) || []
    list.push(o)
    byMat.set(o.material, list)
  })
  byMat.forEach((list, m) => {
    if (list.length < 2) return
    const buffers = list.map((o) => {
      const geo: T.BufferGeometry = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()
      geo.applyMatrix4(inv.clone().multiply(o.matrixWorld))
      for (const key of Object.keys(geo.attributes))
        if (!['position', 'normal', 'uv'].includes(key)) geo.deleteAttribute(key)
      return geo
    })
    const merged = mergeGeometries(buffers)
    if (merged) {
      list.forEach((o) => o.removeFromParent())
      mesh(root, merged, m)
    }
    buffers.forEach((g) => g.dispose())
  })
}
