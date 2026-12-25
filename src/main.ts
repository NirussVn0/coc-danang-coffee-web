import { MotionCache, place } from './motion'
import './style.css'
import gsap from 'gsap'
import { scenery } from './scenery'
import { StreetSound } from './sound'
import { drinks, illustration } from './menu'
import type { createWorld, View } from './world'

const $ = <T extends HTMLElement = HTMLElement>(s: string) => document.querySelector<T>(s)!
const canvas = $<HTMLCanvasElement>('#world')
let cache: MotionCache | undefined
const stage = $('#stage')
const map = $<HTMLDialogElement>('#map')
const sound = new StreetSound()
const sky = scenery()
const poster = $('#poster')
const shade = $('#base-shadow')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const scenes = Array.from(document.querySelectorAll<HTMLElement>('.act'))
const chapters = Array.from(document.querySelectorAll<HTMLAnchorElement>('.rail a'))
const choices = document.querySelectorAll<HTMLButtonElement>('[data-drink]')
const stops = [0, 0.32, 0.595, 1]
const labels = ['Ghé quán', 'Gọi món', 'Pha phin', 'Ngồi chơi']
const parts = Array.from(document.querySelectorAll<HTMLButtonElement>('#parts button'))
const steps = [
  ['Đặt đĩa lọc', 'Chạm đĩa lọc để đặt lên miệng ly. Đĩa giữ phin nằm ngay ngắn.'],
  ['Lắp thân phin', 'Đặt phin đã có cà phê xay lên đĩa. Nén vừa tay để nước thấm đều.'],
  ['Rót nước', 'Chạm ấm để rót chậm từ giữa phin. Cà phê nở dần, thơm cả góc phố.'],
  ['Đậy nắp phin', 'Đặt nắp để giữ hơi nóng. Nhìn kỹ xem ai vừa ghé trên nắp nhé!'],
  ['Chờ phin rỏ', 'Cà phê đang thấm qua lớp bột. Chờ ba giọt rồi mình ra bờ sông.'],
  ['Pha xong rồi!', 'Nhấc phin, khuấy ly và ngắm cầu Rồng bên sông Hàn.'],
]
const storageKey = 'coc:mon'
let favorite: string | null = null
try {
  favorite = localStorage.getItem(storageKey)
} catch {
  /* Private browsing */
}
let drink = drinks.find((item) => item.id === favorite) ?? drinks[1]
let extra = false,
  dusk = false,
  paused = false,
  step = 0,
  stirs = 0
let brewing: gsap.core.Tween | undefined, rotation: gsap.core.Tween | undefined
let toastTimer = 0,
  fireTimer = 0,
  bridgeReady = 0
let flame: Animation | undefined
const rotate = $('#rotate')
let world: Awaited<ReturnType<typeof createWorld>> | undefined
let progress = 0,
  act = -1,
  frameId = 0,
  lastTime = 0,
  settleAt = 0,
  greetUntil = 0,
  stirAt = -10000
let motion = false,
  resetIdle = false,
  loaded = false
let mouseX = 0,
  mouseY = 0,
  mixed = false
const view: View = {
  progress: 0,
  dx: 0,
  dy: 0,
  seconds: 0,
  drink,
  cream: Number(drink.id === 'muoi'),
  lessIce: false,
  angle: 0,
  assembly: 0,
  swirl: 0,
  mix: 0,
  reduced: reduced.matches,
}
const { clamp } = gsap.utils
const length = () => document.documentElement.scrollHeight - innerHeight
const portrait = () => canvas.clientWidth <= canvas.clientHeight
const active = (p: number) => (p < 0.205 ? 0 : p < 0.453 ? 1 : p < 0.838 ? 2 : 3)

function fallback() {
  if (loaded) {
    poster.style.display = 'none'
    return
  }
  const flavor = drink.shot
  const topping = extra ? '-cream' : ''
  const cup = flavor + (mixed && drink.layer ? '-mixed' : '') + topping
  const shot = [
    'street',
    `order-${flavor}`,
    `part${step}-${flavor}${step === 5 ? topping : ''}`,
    view.river ? `river-${cup}` : cup,
  ][act]
  const tall = portrait()
  place(
    poster,
    stops[act],
    canvas.clientWidth,
    canvas.clientHeight,
    tall ? 760 : 1664,
    tall ? 1552 : 1056,
  )
  const size = portrait() ? 'tall' : 'wide'
  poster.style.backgroundImage = 'url(./stills/' + size + '-' + shot + '.webp)'
  poster.style.display = 'block'
}
function toast(message: string) {
  clearTimeout(toastTimer)
  $('#toast').textContent = message
  toastTimer = window.setTimeout(() => {
    $('#toast').textContent = ''
  }, 2400)
}
function drinkText() {
  $('#flavor').textContent = drink.name
  $('#note').textContent = mixed ? 'Uống thong thả, ngó sông Hàn.' : drink.note
  $('#custom').textContent = [view.lessIce && 'Ít đá', extra && 'Thêm kem']
    .filter(Boolean)
    .join(' · ')
  $('#stir').textContent = mixed ? 'Khuấy nữa' : 'Khuấy ly'
  $('#remember').textContent = drink.note
  $('#recipe').textContent = drink.recipe
  choices.forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.drink === drink.id)))
}
function updateBrew() {
  $('#instruction').textContent = steps[step][0]
  $('#guide').textContent = (step < 4 ? `${step + 1}/4 · ` : '') + steps[step][1]
  parts.forEach((button, i) => {
    button.disabled = i !== step || !!brewing
    button.dataset.placed = String(i < step)
  })
  $('#serve').hidden = step !== 5
  $('#parts').hidden = step === 5
  $('#next').toggleAttribute('disabled', act === 2 && step !== 5)
  if (act === 2) fallback()
}
function resetBrew() {
  brewing?.kill()
  brewing = undefined
  view.assembly = step = stirs = 0
  updateBrew()
}
function assemble() {
  if (brewing || act !== 2 || step > 4) return
  view.progress = stops[2]
  const target = step + 1
  const focus = document.activeElement === parts[step]
  if (step < 4) sound.effect(step === 2 ? 'pour' : 'steel')
  let drops = 0
  brewing = gsap.to(view, {
    assembly: target,
    duration: view.reduced ? 0.05 : [0.58, 0.65, 1.75, 0.86, 5.4][step],
    ease: 'none',
    onUpdate() {
      if (step === 4 && !view.reduced) {
        const zoom = Math.sin(Math.PI * (view.assembly! - 4))
        view.progress = stops[2] + 0.125 * zoom
      }
      if (step === 4 && (view.assembly! - 4) * 3 >= drops + 0.64) {
        drops++
        $('#guide').textContent =
          `Giọt thứ ${drops} · ${drops === 3 ? 'Sắp được thưởng thức rồi!' : 'Hít hà mùi cà phê mới pha.'}`
        sound.effect('drop')
      }
      invalidate()
    },
    onComplete() {
      step = target
      brewing = undefined
      updateBrew()
      invalidate()
      if (step === 4) assemble()
      else if (focus && step < 4) parts[step].focus({ preventScroll: true })
      else if (step === 5 && act === 2) $('#serve').focus({ preventScroll: true })
    },
  })
  updateBrew()
}
function select(item: typeof drink) {
  hideHint()
  resetBrew()
  drink = item
  view.drink = drink
  view.cream = Number(extra) + Number(drink.id === 'muoi')
  mixed = false
  view.mix = 0
  view.swirl = 0
  stirAt = -10000
  favorite = drink.id
  try {
    localStorage.setItem(storageKey, favorite)
  } catch {
    /* Keep this order in memory. */
  }
  drinkText()
  sound.effect('ice')
  greet()
  fallback()
}
function greet() {
  const time = performance.now()
  world?.greet(time / 1000)
  greetUntil = time + 670
  invalidate()
}
function stir() {
  hideHint()
  const now = performance.now()
  if (now - stirAt < 1400) return
  stirAt = now
  mixed = true
  drinkText()
  sound.effect('swirl')
  if (++stirs === 3) {
    toast('Ba vòng rồi! Rồng thức giấc.')
    setRiver(true)
    fire()
  }
  fallback()
  invalidate()
}
function setRiver(on: boolean, refresh = true) {
  view.river = on
  stage.dataset.river = String(on)
  $('#view-river').setAttribute('aria-pressed', String(on))
  $('#view-river span').textContent = on ? 'Trở về với ly' : 'Ngắm cầu Rồng'
  $('#dragon').hidden = !on
  if (on) bridgeReady = performance.now() + (view.reduced ? 0 : 800)
  else {
    clearTimeout(fireTimer)
    flame?.cancel()
    sky.classList.remove('firing')
  }
  if (!refresh) return
  direction(progress)
  fallback()
  invalidate()
}
function fire() {
  if (!view.river || sky.classList.contains('firing')) return
  sky.classList.add('firing')
  // Wait for the bridge to settle, including the automatic third-stir reveal.
  fireTimer = window.setTimeout(
    () => {
      sound.effect('fire')
      flame = $('.flame').animate(
        view.reduced
          ? [{ opacity: 1 }, { opacity: 1 }]
          : [
              { transform: 'scale(.03)', opacity: 0 },
              { transform: 'scale(.8,.6)', opacity: 1, offset: 0.16 },
              { transform: 'scale(1,1)', opacity: 1, offset: 0.36 },
              { transform: 'scale(.92,.76)', opacity: 1, offset: 0.53 },
              { transform: 'scale(1.04,.92)', opacity: 1, offset: 0.71 },
              { transform: 'scale(.2,.12)', opacity: 0 },
            ],
        { duration: 1250, easing: 'ease-in-out' },
      )
      flame.onfinish = () => sky.classList.remove('firing')
    },
    Math.max(0, bridgeReady - performance.now()),
  )
}
function navigate(n: number) {
  if (n < 0 || n > 3) return
  map.close()
  if (n === 3 && step !== 5) {
    n = 2
    toast(step === 4 ? 'Chờ phin rỏ hết nhé.' : 'Ráp phin trước khi thưởng thức nhé!')
  }
  window.scrollTo({ top: length() * stops[n], behavior: view.reduced ? 'instant' : 'smooth' })
}
function setChapter(n: number) {
  act = n
  rotation?.kill()
  view.angle = 0
  rotate.hidden = !loaded || n === 1 || n === 2
  if (n !== 3 && view.river) setRiver(false, false)
  if ((n !== 2 && brewing) || (n === 0 && step > 0)) resetBrew()
  stage.dataset.act = String(n)
  scenes.forEach((el, i) => {
    el.hidden = i !== n
    if (i === n && !view.reduced)
      el.animate(
        [
          { opacity: 0.2, translate: '0 10px' },
          { opacity: 1, translate: '0 0' },
        ],
        { duration: 350, easing: 'ease-out' },
      )
  })
  chapters.forEach((el, i) => {
    if (n === i) el.setAttribute('aria-current', 'step')
    else el.removeAttribute('aria-current')
  })
  $('#current').textContent = '0' + (n + 1)
  $('#chapter').textContent = labels[n]
  $<HTMLButtonElement>('#prev').disabled = n === 0
  $('#next').setAttribute('aria-label', n === 3 ? 'Về đầu phố' : 'Chương sau')
  updateBrew()
  fallback()
}
function direction(p: number) {
  const n = active(p)
  if (n !== 3 && mixed && p < 0.81) {
    mixed = false
    view.mix = 0
    view.swirl = 0
    stirAt = -10000
    drinkText()
  }
  if (n !== act) setChapter(n)
  progress = p
  if (act !== 2 || step !== 4) {
    view.progress = view.reduced ? stops[act] : step === 5 || act < 2 ? p : stops[2]
  }
  const t = view.progress
  $('#stage time').textContent = (dusk ? '17:' : '05:') + String(30 + Math.round(t * 10))
  const closeUp = clamp(0, 1, (t - 0.044) / 0.1) * (1 - clamp(0, 1, (t - 0.63) / 0.33))
  stage.style.setProperty('--closer', String(Math.min(1, closeUp)))
  const distance = clamp(0, 1, (t - 0.455) * 10)
  shade.style.opacity = String(1 - 0.92 * closeUp)
  shade.style.transform =
    'translate(' +
    -2 * distance +
    '%,' +
    1.1 * distance +
    '%) scaleX(' +
    (1 - distance * 0.32) +
    ')'
  sky.style.transform = view.river
    ? 'none'
    : `translate3d(${-3 * t}%, ${1.4 * t}%,0) scale(${1 + 0.08 * t})`
  sky.style.opacity = view.river ? '1' : String((portrait() ? 0.65 : 0.81) - closeUp * 0.32)
}
function invalidate() {
  if (!frameId && world && !document.hidden) frameId = requestAnimationFrame(tick)
}
function tick(now: number) {
  frameId = 0
  if (!world || document.hidden || map.open) return
  const elapsed = now - lastTime
  const moving = now < settleAt
  if (
    cache &&
    loaded &&
    moving &&
    act < 2 &&
    (act === 0 || (drink.id === 'sua' && !extra)) &&
    !view.angle &&
    !view.reduced &&
    cache.draw(view.progress, canvas.clientWidth, canvas.clientHeight)
  ) {
    canvas.style.opacity = '0'
    invalidate()
    return
  }
  if (!world.available()) {
    invalidate()
    return
  }
  const action =
    !view.reduced &&
    (now < greetUntil || now - stirAt < 1510 || !!brewing || !!rotation?.isActive())
  const breathe = !world.software && !view.reduced && progress < 0.43
  const quality = (world.software && (moving || action)) || (moving && devicePixelRatio > 1.3)
  if (!moving && !action && resetIdle && breathe && elapsed < 1000 / 28) {
    invalidate()
    return
  }
  const ease = 1 - Math.exp(-Math.max(1, elapsed) * 0.009)
  view.dx += (mouseX - view.dx) * ease
  view.dy += (mouseY - view.dy) * ease
  if (view.reduced) {
    view.dx = 0
    view.dy = 0
  }
  view.seconds = now / 1000
  if (mixed) {
    const cycle = view.reduced ? 1 : clamp(0, 1, (now - stirAt) / 1400)
    view.swirl = 1 - (1 - cycle) ** 3
    view.mix = Math.max(view.mix, view.swirl)
  }
  if (!action && motion) view.swirl = mixed ? 1 : 0
  motion = action
  world.render(view, quality)
  world.submit()
  if (cache) cache.canvas.hidden = true
  canvas.style.opacity = '1'
  if (!loaded) {
    loaded = true
    // Fade the still only once, not on every handoff from cached scroll frames.
    stage.dataset.ready = 'true'
    rotate.hidden = act === 1 || act === 2
    if (act === 0 && !view.reduced) {
      canvas.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220 })
      const reveal = poster.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220 })
      reveal.onfinish = fallback
    } else fallback()
  }
  resetIdle = !moving
  lastTime = now
  if (
    moving ||
    action ||
    breathe ||
    Math.abs(mouseX - view.dx) + Math.abs(mouseY - view.dy) > 0.0002
  )
    invalidate()
}
function handleScroll(p: number) {
  if (step !== 5 && p > stops[2] + 0.001) {
    scrollTo({ top: length() * stops[2], behavior: 'instant' })
    p = stops[2]
  }
  if (Math.abs(p - progress) < 0.0001 && act !== -1) return
  if (view.reduced && active(p) === act) {
    progress = p
    return
  }
  hideHint()
  direction(p)
  settleAt = performance.now() + (view.reduced ? 0 : 175)
  invalidate()
}
function resize() {
  const w = canvas.clientWidth,
    h = canvas.clientHeight
  world?.resize(w, h)
  if (world?.software && !view.reduced) {
    cache ??= new MotionCache()
    cache.prepare(w > h)
  }
  fallback()
  direction(progress)
  invalidate()
}

$('#index').onclick = () => {
  map.showModal()
  brewing?.pause()
}
$('#close').onclick = () => map.close()
map.addEventListener('click', (e) => {
  const r = map.getBoundingClientRect()
  if (
    e.target === map &&
    (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
  )
    map.close()
})
map.onclose = () => {
  if (!document.hidden) brewing?.resume()
  invalidate()
}
$('#sound').onclick = () => $('#sound').setAttribute('aria-pressed', String(sound.toggle()))
$('#prev').onclick = () => navigate(act - 1)
$('#next').onclick = () => navigate((act + 1) % 4)
choices.forEach((button) => {
  const item = drinks.find((d) => d.id === button.dataset.drink)!
  button.insertAdjacentHTML('afterbegin', illustration(item))
  button.onclick = () => select(item)
})
parts.forEach((button) => {
  button.onclick = assemble
})
$('#less').onclick = () => {
  view.lessIce = !view.lessIce
  $('#less').setAttribute('aria-pressed', String(view.lessIce))
  select(drink)
}
$('#extra').onclick = () => {
  extra = !extra
  $('#extra').setAttribute('aria-pressed', String(extra))
  select(drink)
}
$('#view-river').onclick = () => setRiver(!view.river)
$('#dragon').onclick = fire
$('#sunlight').onclick = () => {
  dusk = !dusk
  stage.dataset.dusk = String(dusk)
  $('#sunlight').setAttribute('aria-pressed', String(dusk))
  direction(progress)
  toast(dusk ? 'Chiều xuống bên sông Hàn.' : 'Chào buổi sáng, Đà Nẵng!')
}
rotate.onclick = () => {
  rotation?.kill()
  const angle = view.angle! + (view.reduced ? Math.PI / 2 : Math.PI * 2)
  rotation = gsap.to(view, {
    angle,
    duration: view.reduced ? 0 : 2.5,
    ease: 'power2.inOut',
    onUpdate: invalidate,
    onComplete() {
      view.angle = angle % (2 * Math.PI)
      invalidate()
    },
  })
}
$('#stir').onclick = stir
document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]').forEach(
  (a) =>
    (a.onclick = (e) => {
      e.preventDefault()
      navigate(chapters.findIndex((ch) => ch.hash === a.hash))
    }),
)
window.addEventListener('keydown', (e) => {
  if (map.open || e.altKey || e.ctrlKey || e.metaKey) return
  if (e.key === 'ArrowRight') navigate(act + 1)
  if (e.key === 'ArrowLeft') navigate(act - 1)
})
const hint = $('#hint')
function hideHint() {
  stage.style.cursor = 'auto'
  hint.hidden = true
}
let startX = 0,
  startAngle = 0,
  dragged = false
stage.addEventListener('pointerdown', (e) => {
  dragged = false
  if (!world || e.target !== stage || e.button !== 0 || !e.isPrimary || act === 2) return
  rotation?.kill()
  startX = e.clientX
  startAngle = view.angle!
  stage.setPointerCapture(e.pointerId)
})
stage.addEventListener('lostpointercapture', hideHint)
stage.addEventListener('pointerleave', hideHint)
stage.addEventListener('pointermove', (e) => {
  if (stage.hasPointerCapture(e.pointerId) && (dragged || Math.abs(e.clientX - startX) > 6)) {
    dragged = true
    hideHint()
    view.angle = startAngle - ((e.clientX - startX) * 2 * Math.PI) / innerWidth
    stage.style.cursor = 'grabbing'
    invalidate()
    return
  }
  if (e.pointerType === 'touch' || !world || e.target !== stage || performance.now() < settleAt) {
    hideHint()
    return
  }
  const target = world.hit(e.clientX, e.clientY, view.progress)
  stage.style.cursor = target ? 'pointer' : 'auto'
  hint.hidden = !target
  if (target) {
    hint.textContent =
      target === 'plate'
        ? 'Đặt đĩa lọc'
        : target === 'cup'
          ? 'Khuấy ly'
          : act === 1
            ? 'Đổi món'
            : 'Gọi món'
    hint.style.left = Math.min(innerWidth - 130, e.clientX + 16) + 'px'
    hint.style.top = Math.max(12, e.clientY - 57) + 'px'
  }
  if (!world.software && !view.reduced) {
    mouseX = (e.clientX / innerWidth - 0.5) * 0.105
    mouseY = (e.clientY / innerHeight - 0.5) * 0.066
    invalidate()
  }
})
stage.addEventListener('click', (e) => {
  if (dragged || !world || e.target !== stage) return
  const target = world.hit(e.clientX, e.clientY, view.progress)
  if (target === 'plate' && act === 2 && !step) assemble()
  if (target === 'frog' && act === 1) {
    select(drinks[(drinks.indexOf(drink) + 1) % drinks.length])
    toast('Cóc chọn ' + drink.name.toLowerCase() + ' cho bạn!')
  }
  if ((target === 'order' || target === 'frog') && act === 0) {
    greet()
    navigate(1)
  }
  if (target === 'cup' && act === 3) stir()
})
window.addEventListener('resize', () => {
  // Preserve the current chapter when mobile browser chrome or orientation changes.
  window.scrollTo({ top: progress * length(), behavior: 'instant' })
  resize()
})
document.addEventListener('visibilitychange', () => {
  sound.suspend(document.hidden)
  if (document.hidden) brewing?.pause()
  else if (!map.open) brewing?.resume()
  invalidate()
})
function motionPreference() {
  view.reduced = reduced.matches || paused
  stage.dataset.paused = String(view.reduced)
  $('#pause').hidden = reduced.matches
  $('#pause').setAttribute('aria-pressed', String(paused))
  $('#pause').title = paused ? 'Tiếp tục chuyển động' : 'Tạm dừng chuyển động'
  $('#pause').setAttribute('aria-label', $('#pause').title)
  if (view.reduced) {
    flame?.finish()
    rotation?.kill()
    brewing?.progress(1)
  }
  mouseX = mouseY = 0
  resize()
}
$('#pause').onclick = () => {
  paused = !paused
  motionPreference()
}
reduced.addEventListener('change', motionPreference)
canvas.addEventListener('webglcontextlost', (e) => {
  e.preventDefault()
  if (frameId) cancelAnimationFrame(frameId)
  frameId = 0
  canvas.style.opacity = '0'
  loaded = false
  world = undefined
  rotate.hidden = true
  stage.dataset.ready = 'fallback'
  if (cache) cache.canvas.hidden = true
  fallback()
})
canvas.addEventListener('webglcontextrestored', start)
async function start() {
  if (
    !canvas.getContext('webgl2', {
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    })
  ) {
    stage.dataset.ready = 'fallback'
    return
  }
  try {
    world = await (await import('./world')).createWorld(canvas)
    resize()
  } catch (error) {
    console.warn('Dùng ảnh tĩnh vì 3D không khả dụng.', error)
    stage.dataset.ready = 'fallback'
    fallback()
  }
}

drinkText()
if (favorite === drink.id)
  $('#remember').textContent = `Vẫn ${drink.name.toLowerCase()} như bữa trước hí? ${drink.note}`
const hash = chapters.findIndex((a) => a.hash === location.hash)
if (hash !== -1) scrollTo(0, length() * stops[Math.min(hash, 2)])
handleScroll(clamp(0, 1, scrollY / length()))
motionPreference()
window.addEventListener(
  'scroll',
  () => {
    handleScroll(clamp(0, 1, scrollY / length()))
  },
  { passive: true },
)
if (new URLSearchParams(location.search).has('stats')) {
  Object.assign(window, {
    journeyStats: () => ({
      cameraProgress: view.progress,
      ...world?.stats(),
      progress,
      act,
      assembly: view.assembly,
      angle: view.angle,
      river: view.river,
      loaded,
      tiles: cache?.draws ?? 0,
      settled: loaded && (!cache || cache.canvas.hidden) && performance.now() > settleAt + 25,
    }),
  })
}
// Put the illustrated first frame on screen before creating the WebGL context.
requestAnimationFrame(() => requestAnimationFrame(start))
