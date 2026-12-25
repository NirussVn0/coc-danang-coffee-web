import { composition } from './world/camera'

// The reference render and the live camera must project the same point onto
// the same pixel. Resize uniformly around the composition anchor, never stretch.
export function place(
  el: HTMLElement,
  t: number,
  w: number,
  h: number,
  refW: number,
  refH: number,
) {
  const ref = composition(t, refW, refH)
  const view = composition(t, w, h)
  const height = (h * view.zoom) / ref.zoom
  const width = (height * refW) / refH
  el.style.width = width + 'px'
  el.style.height = height + 'px'
  el.style.left = (w - width) * view.anchorX + 'px'
  el.style.top = (h - height) * view.anchorY + 'px'
}

// CPU rasterizers can take longer than a scroll gesture to draw a frame.
// Use offline renders of our actual camera track until native scrolling settles.
export class MotionCache {
  readonly canvas = document.createElement('canvas')
  private ctx = this.canvas.getContext('2d')!
  private sheets = new Map<string, HTMLImageElement>()
  private previous = ''
  private wide?: boolean
  draws = 0
  constructor() {
    this.canvas.id = 'motion'
    this.canvas.setAttribute('aria-hidden', 'true')
    this.canvas.hidden = true
    document.querySelector('#world')!.after(this.canvas)
  }
  private path(wide: boolean, group: number) {
    return `./motion/${wide ? 'wide' : 'tall'}-milk-${group}.webp`
  }
  prepare(wide: boolean) {
    if (this.wide === wide) return
    this.wide = wide
    const next = new Map<string, HTMLImageElement>()
    // After the counter, every cup and each phin piece is interactive.
    for (let i = 0; i < 5; i++) {
      const url = this.path(wide, i)
      const image = this.sheets.get(url) ?? new Image()
      if (!image.src) {
        image.decoding = 'async'
        image.fetchPriority = i === 0 ? 'high' : 'low'
        image.src = url
        // Decode outside the scroll callback, before the first drawImage.
        image.decode().catch(() => next.delete(url))
      }
      next.set(url, image)
    }
    this.sheets = next
  }
  draw(t: number, w: number, h: number) {
    const n = Math.round(119 * t)
    const k = n % 12
    const key = this.path(w > h, Math.floor(n / 12))
    const image = this.sheets.get(key)
    if (!image?.naturalWidth) return false
    const stamp = key + n + '-' + w + '-' + h
    if (this.previous !== stamp) {
      this.previous = stamp
      const width = image.naturalWidth / 4,
        height = image.naturalHeight / 3
      if (this.canvas.width !== width) {
        this.canvas.width = width
        this.canvas.height = height
      }
      this.ctx.clearRect(0, 0, width, height)
      this.ctx.drawImage(
        image,
        (k % 4) * width,
        Math.floor(k / 4) * height,
        width,
        height,
        0,
        0,
        width,
        height,
      )
      place(this.canvas, n / 119, w, h, width, height)
      this.draws++
    }
    this.canvas.hidden = false
    return true
  }
}
