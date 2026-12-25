import * as T from 'three'
import { brewScene } from './phin'
import { street } from './street'
import { lightScene } from './lights'
import { makeShop } from './cart'
import { frame } from './camera'
import { group } from './primitives'
import type { Drink } from '../menu'

export interface View {
  progress: number
  dx: number
  dy: number
  seconds: number
  drink: Drink
  mix: number
  swirl: number
  reduced: boolean
  angle?: number
  assembly?: number
  cream?: number
  lessIce?: boolean
  river?: boolean
}

export async function createWorld(canvas: HTMLCanvasElement) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: 'high-performance',
  })
  const gl = renderer.getContext() as WebGL2RenderingContext
  const ext = gl.getExtension('WEBGL_debug_renderer_info')
  const device = ext ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)) : ''
  const software = /swiftshader|llvmpipe|software rasterizer/i.test(device)
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(26, 1, 0.1, 160)
  lightScene(renderer, scene)
  const logo = new Image()
  logo.src = './coc.svg'
  await Promise.all([
    logo.decode(),
    document.fonts.load('700 24px "Be Vietnam Pro"'),
    document.fonts.load('400 28px Lobster', 'Cà phê Đen đá Sữa đá'),
  ])
  const shop = group(scene)
  const { frog, drinks: counterCup } = makeShop(shop, logo)
  const { menu, seat, coffee: tableCup } = street(shop)
  const brew = brewScene(scene, logo)
  const raycaster = new T.Raycaster()
  renderer.shadowMap.autoUpdate = false
  await renderer.compileAsync(scene, camera)
  let lastDrink: Drink | undefined, lastCream: number | undefined
  let width = 1,
    height = 1,
    ratio = 1,
    maxRatio = 1
  let shadow = -1
  const limit = software ? 1800000 : 2850000
  function resize(w: number, h: number) {
    width = w
    height = h
    maxRatio = Math.min(1.8, devicePixelRatio, Math.sqrt(limit / (w * h)))
    ratio = maxRatio
    renderer.setDrawingBufferSize(w, h, ratio)
  }
  function render(view: View, fast = false) {
    const { progress: t, seconds, drink, mix, swirl, reduced, dx, dy, cream = 0 } = view
    const next = fast
      ? Math.min(maxRatio, Math.sqrt((software ? 230000 : 1360000) / (width * height)))
      : maxRatio
    if (ratio !== next) {
      ratio = next
      renderer.setDrawingBufferSize(width, height, ratio)
    }
    const assembly = view.assembly ?? 5
    frame(camera, t, width, height, dx + (view.angle ?? 0), dy, view.river, assembly === 5)
    const pull = T.MathUtils.smoothstep(t, 0, 0.22)
    seat.position.set(0.932 + 0.44 * pull, 0, 2.154 + 0.259 * pull)
    seat.rotation.y = 0.27 - 0.55 * pull
    brew.update(
      t,
      seconds,
      drink,
      mix,
      swirl,
      reduced,
      assembly,
      view.cream,
      view.lessIce,
      view.river,
    )
    shop.visible = t < 0.453 || (brew.lid.visible && brew.lid.position.y < 14)
    shop.position.y = t < 0.453 ? 0 : brew.lid.position.y
    frog.update(seconds, t, dx, dy, reduced, !software && t < 0.42)
    if (lastDrink !== drink || lastCream !== cream) {
      counterCup(drink, cream)
      tableCup(drink, cream)
      lastDrink = drink
      lastCream = cream
    }
    // Refresh the street shadow when the street returns on top of the lid.
    const step = Math.round(5 * pull) + (t >= 0.453 ? 6 : 0)
    if (!shop.visible) shadow = -1
    if (step !== shadow && shop.visible) {
      renderer.shadowMap.needsUpdate = true
      shadow = step
    }
    renderer.render(scene, camera)
  }
  function hit(x: number, y: number, t: number) {
    // Portrait layouts translate and scale the canvas to make room for controls.
    const rect = canvas.getBoundingClientRect()
    raycaster.setFromCamera(
      new T.Vector2((2 * (x - rect.left)) / rect.width - 1, 1 - (2 * (y - rect.top)) / rect.height),
      camera,
    )
    if (t < 0.45) {
      if (raycaster.intersectObject(frog.body).length) return 'frog'
      if (t < 0.21 && raycaster.intersectObjects([menu, seat]).length) return 'order'
    }
    if (
      brew.plate.visible &&
      brew.plate.position.y > 0 &&
      t < 0.8 &&
      raycaster.intersectObject(brew.plate).length
    )
      return 'plate'
    if (t > 0.845 && raycaster.intersectObject(brew.side).length) return 'cup'
    return null
  }
  function stats() {
    const { calls, triangles } = renderer.info.render
    return { device, calls, triangles, ratio }
  }
  // Skip stale frames while the GPU is busy. Keep browser input and text responsive.
  let sync: WebGLSync | null = null
  function available() {
    if (!sync) return true
    if (gl.clientWaitSync(sync, 0, 0) === gl.TIMEOUT_EXPIRED) return false
    gl.deleteSync(sync)
    sync = null
    return true
  }
  function submit() {
    sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0)
    gl.flush()
  }
  return { resize, render, software, stats, hit, available, submit, greet: frog.greet }
}
