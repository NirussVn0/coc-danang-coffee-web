import * as T from 'three'
import { draw } from './primitives'
// A small panoramic studio. The bright windows produce legible edges on steel and glass.
export function lightScene(renderer: T.WebGLRenderer, scene: T.Scene) {
  const studio = draw(512, 256, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 256)
    ;['#ffedce', '#dfeaf0', '#a5a5a2', '#574948', '#271e1a', '#664628', '#f3b677'].forEach((s, i) =>
      g.addColorStop(i / 6, s),
    )
    c.fillStyle = g
    c.fillRect(0, 0, 512, 256)
    for (const x of [36, 205, 275, 385, 485]) {
      c.fillStyle = '#1b1721'
      c.fillRect(x - 21, 55, 20, 118)
      c.fillStyle = '#fff7df'
      c.fillRect(x, 60, 28, 89)
      c.fillRect(x + 32, 60, 5, 89)
    }
    c.fillStyle = '#fffdeb'
    c.fillRect(0, 187, 512, 13)
  })
  studio.mapping = T.EquirectangularReflectionMapping
  scene.environment = studio
  scene.environmentIntensity = 0.43
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  const sun = new T.DirectionalLight('#fff2db', 1.94)
  sun.position.set(-6, 8, 5)
  sun.castShadow = true
  Object.assign(sun.shadow.camera, { left: -5, right: 5, bottom: -5, top: 5, near: 1, far: 28 })
  sun.shadow.mapSize.set(1536, 1536)
  sun.shadow.bias = -0.00024
  sun.shadow.normalBias = 0.012
  sun.shadow.radius = 5.2
  const rim = new T.DirectionalLight('#ffefd7', 1.57)
  rim.position.set(4, 4, -8)
  scene.add(rim, sun, new T.HemisphereLight('#fff8f4', '#f6b382', 1.14))
}
