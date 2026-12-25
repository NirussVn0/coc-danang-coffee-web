import * as T from 'three'
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js'
import { makeShop } from '../src/world/cart'
import { street } from '../src/world/street'
import { brewScene } from '../src/world/phin'
import { drinks } from '../src/menu'

// Offline only. GLB stores a still pose with portable PBR alternatives for the GLSL materials.
export async function model(variant: 'street' | 'phin') {
  const scene = new T.Scene()
  const cart = new T.Group()
  cart.name = 'CÓC · Bạch Đằng'
  const logo = new Image()
  logo.src = '/coc.svg'
  await Promise.all([
    logo.decode(),
    document.fonts.load('700 24px "Be Vietnam Pro"', 'CÀ PHÊ'),
    document.fonts.load('400 28px Lobster', 'Cà phê Đen đá Sữa đá'),
  ])
  scene.add(cart)
  const { frog, drinks: counterCup } = makeShop(cart, logo)
  frog.body.name = 'Cóc'
  frog.head.name = 'Đầu'
  frog.update(0, 0, 0, 0, true, false)
  const { menu, seat, coffee: tableCup } = street(cart)
  menu.name = 'Bảng món'
  seat.name = 'Ghế đẩu'
  counterCup(drinks[1], 0)
  tableCup(drinks[1], 0)
  if (variant === 'phin') {
    const root = new T.Group()
    root.name = 'Phin và ly'
    scene.add(root)
    brewScene(root, logo).update(0.595, 0, drinks[1], 1, 0, true)
  }
  const glass = new T.MeshStandardMaterial({
    color: '#fcf6e6',
    transparent: true,
    opacity: 0.16,
    metalness: 0.16,
    roughness: 0.14,
    depthWrite: false,
  })
  const brushed = new T.MeshStandardMaterial({ color: '#d7d5d1', metalness: 0.74, roughness: 0.31 })
  const coffee = new T.MeshStandardMaterial({ color: '#b86731', roughness: 0.23 })
  const indexed = new Map<T.BufferGeometry, T.BufferGeometry>()
  scene.traverse((node) => {
    if (!(node instanceof T.Mesh)) return
    if (node.material.isShaderMaterial) {
      node.material = node.material.transparent
        ? glass
        : node.material.uniforms.mixAmount
          ? coffee
          : brushed
    }
    if (!node.geometry.index) {
      if (!indexed.has(node.geometry))
        indexed.set(node.geometry, mergeVertices(node.geometry, 1e-5))
      node.geometry = indexed.get(node.geometry)!
    }
  })
  const glb = await new GLTFExporter().parseAsync(scene, {
    binary: true,
    onlyVisible: true,
    maxTextureSize: 1024,
  })
  if (!(glb instanceof ArrayBuffer)) throw Error('Expected a binary GLB')
  const restored = await new GLTFLoader().parseAsync(glb, '')
  let meshes = 0
  restored.scene.traverse((obj) => {
    if (obj instanceof T.Mesh) meshes++
  })
  const size = new T.Box3().setFromObject(restored.scene).getSize(new T.Vector3()).toArray()
  if (!meshes || !size.every((v) => Number.isFinite(v) && v > 0)) throw Error('Invalid scene')
  const data = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve((reader.result as string).split(',')[1])
    reader.onerror = reject
    reader.readAsDataURL(new Blob([glb]))
  })
  return { data, meshes, size }
}
