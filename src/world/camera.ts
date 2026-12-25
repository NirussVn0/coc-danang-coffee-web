import type { PerspectiveCamera } from 'three'
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
function smoothstep(v: number, a: number, b: number) {
  const t = Math.max(0, Math.min(1, (v - a) / (b - a)))
  return t * t * (3 - 2 * t)
}
// Position, azimuth and elevation are relative to the miniature's world origin.
// Composition anchors keep the same subject in view when the available space changes.
const keys = [
  // t    y     az   el    height  x    y   portrait height & y
  [0, 1.94, 0.46, 0.265, 8.35, 0.685, 0.475, 16.3, 0.575],
  [0.18, 2.05, 0.22, 0.18, 6.1, 0.765, 0.51, 14.1, 0.58],
  [0.29, 2.56, 0.08, 0.072, 4.34, 0.755, 0.49, 10.6, 0.601],
  [0.39, 2.56, -0.04, 0.092, 4.27, 0.755, 0.49, 10.6, 0.601],
  [0.5, 1.38, -0.52, 0.38, 10.25, 0.68, 0.46, 20, 0.6],
  [0.595, -4.15, -0.19, 0.19, 22.5, 0.688, 0.49, 36, 0.627],
  [0.72, -7.5, 0.14, 0.03, 12.4, 0.7, 0.515, 22, 0.627],
  [1, -8.1, 0.5, 0.16, 14.5, 0.67, 0.52, 25, 0.625],
]
export function composition(t: number, w: number, h: number, serving = true) {
  let i = 0
  while (i < keys.length - 2 && t > keys[i + 1][0]) i++
  // During extraction the camera follows the drops; serving orbits straight
  // from the assembled phin to the glass, without repeating that close-up.
  const reveal = serving && t >= 0.595
  const a = reveal ? keys[5] : keys[i]
  const b = reveal ? keys[7] : keys[i + 1]
  const s = smoothstep(t, a[0], b[0])
  const y = lerp(a[1], b[1], s),
    az = lerp(a[2], b[2], s),
    el = lerp(a[3], b[3], s)
  const size = lerp(a[4], b[4], s),
    x = lerp(a[5], b[5], s),
    top = lerp(a[6], b[6], s)
  const mSize = lerp(a[7], b[7], s),
    mY = lerp(a[8], b[8], s)
  const portrait = w <= h
  const height = portrait
    ? Math.max(mSize, (Math.min(size * 0.96, 7.93) * h) / w)
    : Math.max(size, (size * 1.62 * h) / w)
  const anchorX = portrait ? 0.5 : x,
    anchorY = portrait ? mY : top
  return {
    y,
    az,
    el,
    size: portrait ? mSize : size,
    zoom: (portrait ? mSize : size) / height,
    anchorX,
    anchorY,
  }
}

export function frame(
  camera: PerspectiveCamera,
  t: number,
  w: number,
  h: number,
  dx: number,
  dy: number,
  river = false,
  serving = true,
) {
  const { y, az, el, size, zoom, anchorX, anchorY } = composition(t, w, h, serving)
  // Leave the left bank clear for the dragon, including on narrow phones.
  camera.zoom = river ? zoom * (w <= h ? 0.78 : 0.88) : zoom
  const dist = size / (2 * Math.tan((camera.fov * Math.PI) / 360))
  const theta = az + dx,
    phi = el + dy
  camera.position.set(
    dist * Math.sin(theta) * Math.cos(phi),
    y + dist * Math.sin(phi),
    dist * Math.cos(theta) * Math.cos(phi),
  )
  camera.lookAt(0, y, 0)
  const x = river ? (w <= h ? 0.64 : 0.75) : anchorX
  const top = river ? (w <= h ? 0.545 : 0.5) : anchorY
  camera.setViewOffset(w, h, (0.5 - x) * w, (0.5 - top) * h, w, h)
}
