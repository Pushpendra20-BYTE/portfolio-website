import {
  AdditiveBlending,
  BackSide,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Color,
  DoubleSide,
  Group,
  LinearFilter,
  LineBasicMaterial,
  LineLoop,
  Matrix3,
  Mesh,
  type Object3D,
  PerspectiveCamera,
  PlaneGeometry,
  Points,
  RingGeometry,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  Sprite,
  SpriteMaterial,
  Vector2,
  Vector3,
  Vector4,
  WebGLRenderer,
  WebGLRenderTarget,
} from 'three'
import { trades } from '../data/preview'
import { currentLead } from '../lib/lead'
import { isStill, onStill } from '../lib/still'
import { mood } from './mood'
import * as S from './shaders'

type PlanetSpec = { slug: string; orbit: number; size: number; speed: number; phase: number; colors: [string, string, string]; atm: string; band?: number; scale?: number; cloud?: number; ring?: boolean }

/** One planet per project, and an outermost one for the visitor's own business (see components/Preview.tsx) */
const PLANETS: PlanetSpec[] = [
  { slug: 'snake', orbit: 7.2, size: 0.62, speed: 0.05, phase: 0.6, colors: ['#0f3d1c', '#2f8f3a', '#c5f06a'], atm: '#7dff8a', scale: 3 },
  { slug: 'ai-image-identifier', orbit: 10.6, size: 0.95, speed: 0.036, phase: 2.5, colors: ['#0b1440', '#5b2bd6', '#33e0ff'], atm: '#6fa8ff', band: 0.45, scale: 2.4 },
  { slug: 'vikaspath', orbit: 14.2, size: 1.15, speed: 0.028, phase: 5.35, colors: ['#062a78', '#1467b0', '#4f8f48'], atm: '#69b4ff', scale: 1.9, cloud: 1 },
  { slug: 'hrms', orbit: 18.2, size: 1.3, speed: 0.021, phase: 3.75, colors: ['#5a1f12', '#c2562a', '#f3b27a'], atm: '#ff9a6b', scale: 2.2 },
  { slug: 'stoksetu', orbit: 23.4, size: 2.3, speed: 0.015, phase: 1.15, colors: ['#8a5a34', '#d9a86c', '#f6e3c0'], atm: '#ffd9a0', band: 0.95, scale: 1.6, ring: true },
  { slug: 'stoksetu-website', orbit: 28.6, size: 1.05, speed: 0.011, phase: 4.5, colors: ['#0a4c5c', '#22a6a1', '#c7fff0'], atm: '#7ff5ea', band: 0.8, scale: 1.8 },
  { slug: 'portfolio-platform', orbit: 32.6, size: 0.9, speed: 0.009, phase: 0.05, colors: ['#1c2a78', '#4a6cf0', '#dfe8ff'], atm: '#8fb0ff', band: 0.6, scale: 1.5 },
  { slug: 'yours', orbit: 38, size: 1.6, speed: 0.007, phase: 2.9, colors: ['#101f6e', '#3d5bff', '#cfe0ff'], atm: '#7fa2ff', scale: 1.9, cloud: 0.6 },
]

type State = { w: Vector4; sink: number; dim: number; word: number; solar: number; pos: Vector3; look: Vector3 }
const blank = (): State => ({ w: new Vector4(1, 0, 0, 0), sink: 0, dim: 0, word: 0, solar: 0, pos: new Vector3(), look: new Vector3() })
const clamp01 = (x: number) => Math.min(1, Math.max(0, x))
const ease = (x: number) => x * x * (3 - 2 * x)

type Station = { scene: string; side: number; dim: number; from: number; to: number }

export function startUniverse(canvas: HTMLCanvasElement, onReady: () => void) {
  let still = isStill()
  const renderer = new WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' })
  renderer.autoClear = false
  renderer.debug.checkShaderErrors = import.meta.env.DEV
  const small = Math.min(window.innerWidth, window.innerHeight) < 600
  const scene = new Scene()
  const camera = new PerspectiveCamera(46, 1, 0.1, 3000)
  const fade = { value: 1 }
  const time = { value: 0 }
  const px = { value: 1 }

  /* ---- Worlds: drawn at reduced size, then stretched over the screen ---- */
  const target = new WebGLRenderTarget(4, 4, { depthBuffer: false, minFilter: LinearFilter, magFilter: LinearFilter })
  const world = {
    uA: { value: 1 },
    uT: time,
    uSink: { value: 0 },
    uDim: { value: 0 },
    uW: { value: new Vector4(1, 0, 0, 0) },
    uM: { value: new Vector2() },
    /** Pointer position, and how lively it has been lately */
    uP: { value: new Vector2() },
    uE: { value: 0 },
    uCam: { value: new Matrix3() },
  }
  const quad = new PlaneGeometry(2, 2)
  const flat = { vertexShader: S.QUAD_VERT, depthTest: false, depthWrite: false }
  const worldScene = new Scene()
  const worlds = S.WORLDS.map((fragmentShader) => {
    const mesh = new Mesh(quad, new ShaderMaterial({ ...flat, fragmentShader, uniforms: world, transparent: true, blending: AdditiveBlending }))
    mesh.frustumCulled = false
    worldScene.add(mesh)
    return { mesh, ready: false }
  })
  const copyScene = new Scene()
  const copyQuad = new Mesh(quad, new ShaderMaterial({ ...flat, fragmentShader: S.COPY_FRAG, uniforms: { uMap: { value: target.texture } } }))
  copyQuad.frustumCulled = false
  copyScene.add(copyQuad)

  /* ---- Lens: the finished picture passes through here on its way to the screen ---- */
  const picture = new WebGLRenderTarget(4, 4, { minFilter: LinearFilter, magFilter: LinearFilter })
  const soft = () => new WebGLRenderTarget(4, 4, { depthBuffer: false, minFilter: LinearFilter, magFilter: LinearFilter })
  const [bright, glowMap, flareMap] = [soft(), soft(), soft()]
  const pass = (fragmentShader: string, uniforms: ShaderMaterial['uniforms']) => {
    const s = new Scene()
    const mesh = new Mesh(quad, new ShaderMaterial({ ...flat, fragmentShader, uniforms }))
    mesh.frustumCulled = false
    s.add(mesh)
    return { scene: s, uniforms }
  }
  const pick = pass(S.BRIGHT_FRAG, { uMap: { value: picture.texture }, uStep: { value: new Vector2() } })
  const blur = pass(S.BLUR_FRAG, { uMap: { value: bright.texture }, uStep: { value: new Vector2() } })
  const lens = pass(S.LENS_FRAG, { uMap: { value: picture.texture }, uGlow: { value: glowMap.texture }, uFlare: { value: flareMap.texture }, uT: time, uGain: { value: 1 }, uRush: { value: 0 } })
  const smear = (from: WebGLRenderTarget, to: WebGLRenderTarget, x: number, y: number) => {
    blur.uniforms.uMap.value = from.texture
    ;(blur.uniforms.uStep.value as Vector2).set(x / from.width, y / from.height)
    renderer.setRenderTarget(to)
    renderer.render(blur.scene, camera)
  }

  /* ---- Stars and galaxy ---- */
  const space = new Group()
  scene.add(space)
  const cloud = (count: number, place: (i: number, out: Vector3) => [Color, number], vertexShader: string) => {
    const pos = new Float32Array(count * 3)
    const col = new Float32Array(count * 3)
    const size = new Float32Array(count)
    const v = new Vector3()
    for (let i = 0; i < count; i++) {
      const [c, s] = place(i, v)
      v.toArray(pos, i * 3)
      c.toArray(col, i * 3)
      size[i] = s
    }
    const g = new BufferGeometry()
    g.setAttribute('position', new BufferAttribute(pos, 3))
    g.setAttribute('color', new BufferAttribute(col, 3))
    g.setAttribute('aS', new BufferAttribute(size, 1))
    const points = new Points(g, new ShaderMaterial({ vertexShader, fragmentShader: S.POINT_FRAG, uniforms: { uPx: px, uT: time, uFade: fade }, transparent: true, depthWrite: false, blending: AdditiveBlending }))
    points.frustumCulled = false
    space.add(points)
    return points
  }
  const tint = new Color()
  const starTints = ['#ffffff', '#cfe0ff', '#ffe3c4', '#9fc0ff'].map((c) => new Color(c))
  cloud(small ? 1800 : 3600, (_, v) => {
    v.randomDirection().multiplyScalar(900)
    return [starTints[(Math.random() * 4) | 0], 1 + Math.random() ** 6 * 4.2]
  }, S.STAR_VERT)
  const core = new Color('#ffd9a8')
  const mid = new Color('#ff7fa0')
  const edge = new Color('#4f7dff')
  const gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) / 1.5
  cloud(small ? 16000 : 42000, (i, v) => {
    const r = 4 + Math.random() ** 1.7 * 250
    const arm = ((i % 4) / 4) * Math.PI * 2
    const spread = 14 + r * 0.13
    const a = arm + r * 0.021 + gauss() * 0.16
    v.set(Math.cos(a) * r + gauss() * spread, gauss() * (22 * Math.exp(-r / 45) + 5), Math.sin(a) * r + gauss() * spread)
    const k = r / 250
    tint.copy(core).lerp(mid, clamp01(k * 2.4)).lerp(edge, clamp01(k * 1.7 - 0.35))
    return [tint.clone().multiplyScalar(0.55 + Math.random() * 0.5), 0.7 + Math.random() ** 4 * 3]
  }, S.GALAXY_VERT)

  /* ---- Sun ---- */
  const sphere = new SphereGeometry(1, small ? 48 : 72, small ? 32 : 48)
  const sun = new Mesh(sphere, new ShaderMaterial({ vertexShader: S.PLANET_VERT, fragmentShader: S.SUN_FRAG, uniforms: { uT: time, uFade: fade }, transparent: true }))
  sun.scale.setScalar(3)
  space.add(sun)
  const glowCanvas = document.createElement('canvas')
  glowCanvas.width = glowCanvas.height = 256
  const ctx = glowCanvas.getContext('2d')
  if (ctx) {
    const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128)
    g.addColorStop(0, 'rgba(255,220,160,1)')
    g.addColorStop(0.16, 'rgba(255,150,60,.55)')
    g.addColorStop(0.42, 'rgba(255,90,30,.13)')
    g.addColorStop(1, 'rgba(255,60,20,0)')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, 256, 256)
  }
  const glow = new Sprite(new SpriteMaterial({ map: new CanvasTexture(glowCanvas), blending: AdditiveBlending, transparent: true, depthWrite: false }))
  glow.scale.setScalar(24)
  space.add(glow)
  // Seen from afar, the whole heart of the galaxy shines
  const heart = new Sprite(new SpriteMaterial({ map: glow.material.map, color: '#ffc9a0', blending: AdditiveBlending, transparent: true, depthWrite: false, depthTest: false }))
  heart.scale.set(230, 120, 1)
  space.add(heart)

  /* ---- Planets ---- */
  const orbitMaterial = new LineBasicMaterial({ color: '#8fa8e8', transparent: true, opacity: 0.2, depthWrite: false })
  const planets = PLANETS.map((spec) => {
    const u = {
      uC1: { value: new Color().setStyle(spec.colors[0], '') },
      uC2: { value: new Color().setStyle(spec.colors[1], '') },
      uC3: { value: new Color().setStyle(spec.colors[2], '') },
      uAtm: { value: new Color().setStyle(spec.atm, '') },
      uBand: { value: spec.band ?? 0 },
      uScale: { value: spec.scale ?? 2 },
      uCloud: { value: spec.cloud ?? 0 },
      uHot: { value: 0 },
      uT: time,
      uFade: fade,
    }
    const body = new Mesh(sphere, new ShaderMaterial({ vertexShader: S.PLANET_VERT, fragmentShader: S.PLANET_FRAG, uniforms: u, transparent: true }))
    const halo = new Mesh(sphere, new ShaderMaterial({ vertexShader: S.PLANET_VERT, fragmentShader: S.HALO_FRAG, uniforms: u, transparent: true, side: BackSide, blending: AdditiveBlending, depthWrite: false }))
    body.scale.setScalar(spec.size)
    halo.scale.setScalar(spec.size * 1.16)
    const group = new Group()
    group.rotation.z = 0.32
    group.add(body, halo)
    const moons: Mesh[] = []
    if (spec.ring) {
      const [a, b] = [spec.size * 1.4, spec.size * 2.25]
      const ring = new Mesh(new RingGeometry(a, b, 128, 1), new ShaderMaterial({ vertexShader: S.RING_VERT, fragmentShader: S.RING_FRAG, uniforms: { uR: { value: new Vector2(a, b) }, uFade: fade }, transparent: true, side: DoubleSide, depthWrite: false }))
      ring.rotation.x = Math.PI / 2
      group.add(ring)
      // Eleven moons: one for each of StokSetu's services
      for (let i = 0; i < 11; i++) {
        const moon = new Mesh(sphere, body.material)
        moon.scale.setScalar(0.07 + (i % 3) * 0.025)
        moons.push(moon)
        group.add(moon)
      }
    }
    space.add(group)
    const path = new BufferGeometry().setFromPoints(Array.from({ length: 160 }, (_, i) => new Vector3(Math.cos((i / 80) * Math.PI) * spec.orbit, 0, Math.sin((i / 80) * Math.PI) * spec.orbit)))
    space.add(new LineLoop(path, orbitMaterial))
    return { spec, group, body, moons, hot: u.uHot, tint: [u.uC1.value, u.uC2.value, u.uC3.value, u.uAtm.value] }
  })
  const tone = new Color()
  const planet = (slug: string) => planets.find((p) => p.spec.slug === slug) ?? planets[2]

  /* ---- Specks near the lens ---- */
  const speckCount = small ? 260 : 620
  const speckGeo = new BufferGeometry()
  speckGeo.setAttribute('position', new BufferAttribute(Float32Array.from({ length: speckCount * 3 }, Math.random), 3))
  speckGeo.setAttribute('aS', new BufferAttribute(Float32Array.from({ length: speckCount }, Math.random), 1))
  const speck = { uO: { value: new Vector3() }, uPx: px, uSize: { value: 2 }, uT: time, uBubble: { value: 0 }, uC: { value: new Color('#fff') }, uO2: { value: 0.5 } }
  const specks = new Points(speckGeo, new ShaderMaterial({ vertexShader: S.SPECK_VERT, fragmentShader: S.SPECK_FRAG, uniforms: speck, transparent: true, depthTest: false, depthWrite: false, blending: AdditiveBlending }))
  specks.frustumCulled = false
  specks.renderOrder = 5
  scene.add(specks)

  /* ---- The words made of sand ---- */
  const word = { uF: { value: 0 }, uT: time, uPx: px, uFit: { value: new Vector2(1, 0) }, uPtr: { value: new Vector2(99, 99) } }
  let words: Points | null = null
  let wordsReady = false
  const makeWords = () => {
    const c = document.createElement('canvas')
    c.width = 1200
    c.height = 260
    const g = c.getContext('2d', { willReadFrequently: true })
    if (!g) return
    g.font = '500 150px Jost, sans-serif'
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.fillStyle = '#fff'
    g.fillText('L E T ’ S   B U I L D', 600, 135, 1160)
    const data = g.getImageData(0, 0, 1200, 260).data
    const spots: number[] = []
    for (let y = 0; y < 260; y += 2) for (let x = 0; x < 1200; x += 2) if (data[(y * 1200 + x) * 4 + 3] > 128) spots.push(x, y)
    if (!spots.length) return
    const n = small ? 7000 : 15000
    const from = new Float32Array(n * 3)
    const to = new Float32Array(n * 3)
    const seed = new Float32Array(n)
    for (let i = 0; i < n; i++) {
      const s = ((Math.random() * spots.length) / 2) | 0
      to.set([(spots[s * 2] + Math.random() * 2 - 600) / 1200, (130 - spots[s * 2 + 1] + Math.random() * 2) / 1200, 0], i * 3)
      from.set([Math.random() * 2 - 1, Math.random() * 2 - 1, Math.random() * 2 - 1], i * 3)
      seed[i] = Math.random()
    }
    const geo = new BufferGeometry()
    geo.setAttribute('position', new BufferAttribute(from, 3))
    geo.setAttribute('aTo', new BufferAttribute(to, 3))
    geo.setAttribute('aS', new BufferAttribute(seed, 1))
    words = new Points(geo, new ShaderMaterial({ vertexShader: S.WORD_VERT, fragmentShader: S.WORD_FRAG, uniforms: word, transparent: true, depthTest: false, depthWrite: false }))
    words.frustumCulled = false
    words.renderOrder = 6
    const made = words
    made.visible = false
    void prepare(made, picture).then(() => {
      scene.add(made)
      wordsReady = true
      if (still && spaceReady) request()
    })
  }

  let started = false

  /* ---- Sections of the page are stations on the camera's path ---- */
  let stations: Station[] = []
  let labels: { el: HTMLElement; slug: string; w: number; h: number; x: number; y: number }[] = []
  let ceiling = 0
  let tagsShown = true
  const measure = () => {
    const half = window.innerHeight / 2
    stations = [...document.querySelectorAll<HTMLElement>('[data-scene]')].map((el) => {
      const box = el.getBoundingClientRect()
      const top = box.top + window.scrollY
      const middle = top + box.height / 2
      return {
        scene: el.dataset.scene ?? 'galaxy',
        side: Number(el.dataset.side ?? 0),
        dim: Number(el.dataset.dim ?? 0),
        from: Math.min(top + half, middle),
        to: Math.max(top + box.height - half, middle),
      }
    })
    labels = [...document.querySelectorAll<HTMLElement>('[data-planet]')].map((el) => ({ el, slug: el.dataset.planet ?? '', w: el.offsetWidth, h: el.offsetHeight, x: 0, y: 0 }))
    tagsShown = true
    // Name tags keep below the heading, which stays in place while they move
    const heading = labels[0]?.el.closest('section')?.querySelector<HTMLElement>('.scene-text')
    ceiling = heading ? parseFloat(getComputedStyle(heading).top) + heading.offsetHeight + 10 : 0
    if (still && started) request()
  }

  const up = new Vector3(0, 1, 0)
  const [toSun, across, tmp] = [new Vector3(), new Vector3(), new Vector3()]
  const near = (slug: string, distance: number, side: number, s: State) => {
    const p = planet(slug)
    const c = p.group.position
    const r = p.spec.size
    toSun.copy(c).multiplyScalar(-1).normalize()
    across.crossVectors(up, toSun).normalize()
    s.pos.copy(toSun).multiplyScalar(0.62).addScaledVector(across, 0.9).addScaledVector(up, 0.28).normalize().multiplyScalar(r * distance).add(c)
    // Aim beside the planet so that it sits next to the text, or above it on a tall screen
    tmp.copy(c).sub(s.pos).normalize()
    across.crossVectors(tmp, up).normalize()
    s.look.copy(c)
    if (camera.aspect < 0.9) s.look.addScaledVector(up, -r * distance * 0.2)
    else s.look.addScaledVector(across, -side * r * distance * 0.21 * Math.min(camera.aspect, 2))
  }
  const describe = (st: Station, s: State) => {
    const [name, slug = ''] = st.scene.split(':')
    const back = camera.aspect < 0.9 ? 1.75 : 1
    s.w.set(0, 0, 0, 0)
    s.sink = 0
    s.word = 0
    s.solar = 0
    s.dim = st.dim
    if (name === 'galaxy') {
      s.w.x = 1
      s.pos.set(30, 92 * back, 172 * back)
      // The bright core sits below the words, or to one side of them
      s.look.set(camera.aspect < 0.9 ? 0 : -st.side * 62, camera.aspect < 0.9 ? 62 : st.side ? 12 : 44, 0)
    } else if (name === 'solar') {
      s.w.x = 1
      s.solar = 1
      s.pos.set(3, 40 * back, 55 * back)
      s.look.set(0, camera.aspect < 0.9 ? 2 : 0.5, 0)
    } else if (name === 'planet') {
      s.w.x = 1
      const ringed = planet(slug).spec.ring ? 1.5 : 1
      near(slug, (camera.aspect < 0.9 ? 7.6 : 5) * ringed, st.side, s)
    } else {
      // Every world with weather is reached by falling into the blue planet
      near('vikaspath', 1.35, 0, s)
      if (name === 'air') s.w.y = 1
      else if (name === 'ocean' || name === 'deep') {
        s.w.z = 1
        s.sink = name === 'deep' ? 1 : 0
      } else {
        s.w.w = 1
        s.word = name === 'finale' ? 1 : 0
      }
    }
  }

  const [a, b, goal, now] = [blank(), blank(), blank(), blank()]
  const blend = (t: number) => {
    goal.w.lerpVectors(a.w, b.w, t)
    // Falling from space: arrive close to the planet first, then let the sky take over
    const fall = a.w.x === 1 && b.w.x === 0
    const rise = a.w.x === 0 && b.w.x === 1
    if (fall) goal.w.lerpVectors(a.w, b.w, ease(clamp01((t - 0.45) / 0.55)))
    if (rise) goal.w.lerpVectors(a.w, b.w, ease(clamp01(t / 0.55)))
    goal.sink = a.sink + (b.sink - a.sink) * t
    // Going from water to anything else, stay at the depth we left
    if (a.w.z !== b.w.z) goal.sink = a.w.z ? a.sink : b.sink
    goal.dim = a.dim + (b.dim - a.dim) * t
    goal.word = a.word + (b.word - a.word) * t
    goal.solar = a.solar + (b.solar - a.solar) * t
    const move = fall ? ease(clamp01(t / 0.7)) : t
    goal.look.lerpVectors(a.look, b.look, move)
    // Zoom by ratio, not by distance, so flying from a galaxy to a planet feels even
    const [da, db] = [a.pos.distanceTo(a.look), b.pos.distanceTo(b.look)]
    const dist = Math.exp(Math.log(da) + (Math.log(db) - Math.log(da)) * move)
    goal.pos.lerpVectors(tmp.copy(a.pos).sub(a.look).normalize(), toSun.copy(b.pos).sub(b.look).normalize(), move).normalize().multiplyScalar(dist).add(goal.look)
  }
  const aim = () => {
    if (!stations.length) return
    const y = window.scrollY + window.innerHeight / 2
    let i = stations.findIndex((s) => y <= s.to)
    if (i < 0) i = stations.length - 1
    const here = stations[i]
    const before = stations[i - 1]
    if (before && y < here.from) {
      describe(before, a)
      describe(here, b)
      blend(ease(clamp01((y - before.to) / Math.max(1, here.from - before.to))))
    } else {
      describe(here, a)
      describe(here, b)
      blend(0)
    }
  }

  /* ---- Sizes, with resolution that adapts to the device ---- */
  let quality = Math.min(window.devicePixelRatio, small ? 1.5 : 1.25)
  const resize = () => {
    const [w, h] = [canvas.clientWidth || 1, canvas.clientHeight || 1]
    renderer.setPixelRatio(quality)
    renderer.setSize(w, h, false)
    px.value = quality
    const k = quality * (small ? 0.5 : 0.55)
    const [fw, fh] = [Math.max(2, Math.round(w * quality)), Math.max(2, Math.round(h * quality))]
    picture.setSize(fw, fh)
    for (const t of [bright, glowMap, flareMap]) t.setSize(Math.ceil(fw / 4), Math.ceil(fh / 4))
    ;(pick.uniforms.uStep.value as Vector2).set(2 / fw, 2 / fh)
    target.setSize(Math.max(2, Math.round(w * k)), Math.max(2, Math.round(h * k)))
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    world.uA.value = camera.aspect
    measure()
  }

  const mouse = new Vector2()
  let hovered = ''
  let energy = 0
  const onMove = (e: PointerEvent) => {
    const [x, y] = [(e.clientX / window.innerWidth) * 2 - 1, 1 - (e.clientY / window.innerHeight) * 2]
    energy = Math.min(1, energy + Math.hypot(x - mouse.x, y - mouse.y) * 1.6)
    mouse.set(x, y)
    hovered = (e.target as Element).closest?.<HTMLElement>('[data-planet]')?.dataset.planet ?? ''
  }
  const view = new Vector3()
  const colors = { space: new Color('#bcd0ff'), air: new Color('#ffe2d0'), ocean: new Color('#a8f4ff'), dust: new Color('#ffb066') }
  let spaceReady = false
  let stopped = false
  let last = performance.now()
  let lastScroll = window.scrollY
  let speed = 0
  let slow = 0
  let frames = 0
  let late = 0
  let before = 0
  let settled = false
  let steady = false
  let id = 0

  const render = (ms: number) => {
    const raw = (ms - last) / 1000
    const dt = Math.min(0.05, Math.max(0, raw))
    last = ms
    if (!still) time.value += dt

    // The visitor's planet takes the colours of their kind of business
    const wanted = trades.find((t) => t.id === currentLead().trade)
    planet('yours').tint.forEach((c, i) => c.lerp(tone.setStyle(wanted?.planet[i] ?? '#ffffff', ''), still ? 1 : Math.min(1, dt * 3)))
    for (const p of planets) {
      const angle = p.spec.phase + time.value * p.spec.speed
      p.group.position.set(Math.cos(angle) * p.spec.orbit, Math.sin(angle * 2) * 0.35, Math.sin(angle) * p.spec.orbit)
      p.group.scale.setScalar(Math.max(0.001, clamp01((150 - now.pos.length()) / 60)))
      p.body.rotation.y = time.value * 0.07 + p.spec.phase
      p.hot.value += ((p.spec.slug === hovered ? 0.8 : 0) - p.hot.value) * (still ? 1 : Math.min(1, dt * 7))
      const close = p.moons.length > 0 && p.group.position.distanceToSquared(now.pos) < 3600
      p.moons.forEach((m, i) => {
        m.visible = close
        if (!close) return
        const t = time.value * (0.12 + i * 0.013) + i * 2.1
        const r = p.spec.size * (2.5 + (i % 4) * 0.24)
        m.position.set(Math.cos(t) * r, Math.sin(t * 1.7 + i) * 0.25, Math.sin(t) * r)
      })
    }

    aim()
    if (!started) {
      started = true
      Object.assign(now, { sink: goal.sink, dim: goal.dim, word: goal.word, solar: goal.solar })
      now.w.copy(goal.w)
      now.look.copy(goal.look)
      // The opening shot starts further out and falls inwards
      now.pos.copy(goal.pos).sub(goal.look).multiplyScalar(still ? 1 : 2.6).add(goal.look)
    }
    const k = still ? 1 : 1 - Math.exp(-dt * 3.6)
    now.w.lerp(goal.w, k)
    now.pos.lerp(goal.pos, k)
    now.look.lerp(goal.look, k)
    now.sink += (goal.sink - now.sink) * k
    now.dim += (goal.dim - now.dim) * k
    now.word += (goal.word - now.word) * k
    now.solar += (goal.solar - now.solar) * k
    world.uM.value.lerp(mouse, still ? 0 : k * 0.5)
    const m = world.uM.value
    energy *= Math.exp(-dt * 0.9)
    world.uP.value.lerp(mouse, still ? 1 : Math.min(1, dt * 9))
    world.uE.value = still ? 0 : energy

    // Fast scrolling widens the lens for a sense of speed
    const v = dt ? Math.abs(window.scrollY - lastScroll) / dt / window.innerHeight : 0
    lastScroll = window.scrollY
    speed += (Math.min(v, 5) - speed) * Math.min(1, dt * 4)
    camera.fov = 46 + (still ? 0 : speed * 4.5)
    camera.position.copy(now.pos)
    const reach = now.pos.distanceTo(now.look)
    camera.lookAt(now.look)
    camera.translateX(m.x * reach * 0.035)
    camera.translateY(m.y * reach * 0.025)
    camera.lookAt(now.look)
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()

    const w = now.w
    Object.assign(mood, { space: w.x, air: w.y, ocean: w.z, dust: w.w, sink: now.sink })
    fade.value = w.x * (1 - now.dim * 0.85)
    space.visible = w.x > 0.01 && spaceReady
    worlds.forEach((o, i) => (o.mesh.visible = o.ready && w.getComponent(i) > 0.003))
    glow.material.opacity = fade.value
    heart.material.opacity = 0.62 * fade.value * clamp01((now.pos.length() - 90) / 90)
    orbitMaterial.opacity = 0.2 * fade.value * clamp01(now.solar + 0.15)
    world.uW.value.copy(w)
    world.uSink.value = now.sink
    world.uDim.value = now.dim
    world.uCam.value.setFromMatrix4(camera.matrixWorld)

    speck.uO.value.x += dt * (w.x * 0.12 + w.y * 2.4 + w.z * 0.15 + w.w * 7)
    speck.uO.value.y += dt * (w.x * 0.05 + w.y * 0.2 + w.z * 1.5 + w.w * 0.7)
    speck.uO.value.z += dt * (w.x * (0.25 + speed * 9) + w.y * 2.2 + w.w * 1.2)
    const under = w.z * clamp01(now.sink * 1.6 - 0.5)
    speck.uBubble.value = under
    speck.uSize.value = 2.2 * w.x + 5 * w.y + 2.4 * w.z + 5 * under + 3.4 * w.w
    speck.uO2.value = (0.45 * w.x + 0.12 * w.y + 0.12 * w.z + 0.4 * under + 0.62 * w.w) * (1 - now.dim * 0.7)
    speck.uC.value.setRGB(0, 0, 0)
    ;(['space', 'air', 'ocean', 'dust'] as const).forEach((n) => {
      const c = colors[n]
      speck.uC.value.r += c.r * mood[n]
      speck.uC.value.g += c.g * mood[n]
      speck.uC.value.b += c.b * mood[n]
    })
    word.uF.value = now.word
    if (words && wordsReady) words.visible = now.word > 0.01
    const wide = 2 * Math.tan((camera.fov * Math.PI) / 360) * 10 * camera.aspect
    word.uFit.value.set(Math.min(wide * 0.92, 13), 0.6)
    if (!still) word.uPtr.value.set((world.uP.value.x * wide) / 2, (world.uP.value.y * wide) / 2 / camera.aspect)

    renderer.setRenderTarget(target)
    renderer.clear()
    renderer.render(worldScene, camera)
    renderer.setRenderTarget(picture)
    renderer.clear()
    renderer.render(copyScene, camera)
    renderer.clearDepth()
    renderer.render(scene, camera)
    renderer.setRenderTarget(bright)
    renderer.render(pick.scene, camera)
    smear(bright, flareMap, 1.6, 0)
    smear(flareMap, glowMap, 0, 1.6)
    // The flare is the same light, stretched much further sideways
    smear(bright, flareMap, 7, 0)
    // The open skies already carry a bright sun, so they need far less glow than space
    const sky = Math.min(1, world.uW.value.y + world.uW.value.z)
    lens.uniforms.uGain.value = (1 - now.dim * 0.6) * (1 - sky * 0.8)
    lens.uniforms.uRush.value = still ? 0 : Math.min(speed, 4) / 4
    renderer.setRenderTarget(null)
    renderer.render(lens.scene, camera)

    // Name tags follow their planets
    const shown = clamp01(now.solar * 2.2 - 1.2) * clamp01(w.x * 2 - 1)
    // Touching the page's styles costs a phone real time, so only while the names are to be seen
    if (shown > 0.01 || tagsShown) {
      tagsShown = shown > 0.01
      for (const l of labels) {
        view.copy(planet(l.slug).group.position)
        view.y -= planet(l.slug).spec.size * 1.25
        view.project(camera)
        l.x = Math.min(canvas.clientWidth - l.w / 2 - 8, Math.max(l.w / 2 + 8, ((view.x + 1) / 2) * canvas.clientWidth))
        l.y = Math.max(ceiling, ((1 - view.y) / 2) * canvas.clientHeight + 4)
      }
      // ...and never cover one another: from the top down, each makes room for those above it
      labels.sort((p, q) => p.y - q.y)
      labels.forEach((l, i) => {
        for (const o of labels.slice(0, i)) if (Math.abs(l.x - o.x) < (l.w + o.w) / 2 + 6 && l.y < o.y + o.h + 4) l.y = Math.max(l.y, o.y + o.h + 4)
        l.el.style.transform = `translate(${l.x}px, ${l.y}px) translate(-50%, 0)`
        l.el.style.opacity = String(shown)
        l.el.style.visibility = shown > 0.1 ? 'visible' : 'hidden'
      })
    }

    // Most frames late for a while: lower the resolution, never the content. A single hiccup doesn't count.
    // If a step down doesn't help, the limit is elsewhere (a 30 Hz screen, battery saver), so take it back and stop trying:
    // an even 30 frames a second then looks smoother than an uneven 45. The page itself still scrolls at full speed.
    if (!still && !settled && raw < 0.5) {
      frames++
      slow += raw
      if (raw > 0.0215) late++
      if (frames === 90) {
        const average = slow / frames
        const smooth = late < 40
        const helped = !before || smooth || average < before * 0.93
        if (!helped) {
          quality /= 0.8
          steady = true
        }
        settled = !helped || (!smooth && quality <= 0.55)
        if (!smooth && !settled) quality = Math.max(0.55, quality * 0.8)
        if (!smooth) resize()
        before = smooth ? 0 : average
        slow = frames = late = 0
      }
    }
  }

  const loop = (ms: number) => {
    if (still) return
    id = requestAnimationFrame(loop)
    if (steady && ms - last < 30) return
    render(ms)
  }
  const request = () => {
    cancelAnimationFrame(id)
    id = requestAnimationFrame(render)
  }

  const sizes = new ResizeObserver(resize)
  sizes.observe(canvas)
  const main = document.getElementById('main')
  const layout = new ResizeObserver(measure)
  if (main) layout.observe(main)
  // A new page keeps the same <main>, so watch for its sections being swapped as well
  const swaps = new MutationObserver(measure)
  if (main) swaps.observe(main, { childList: true })
  window.addEventListener('pointermove', onMove, { passive: true })
  const onScroll = () => {
    if (still && started) request()
  }
  window.addEventListener('scroll', onScroll, { passive: true })
  // The pause button in the header
  const unwatch = onStill(() => {
    still = isStill()
    if (!started) return
    cancelAnimationFrame(id)
    last = performance.now()
    id = requestAnimationFrame(still ? render : loop)
  })
  resize()
  void document.fonts.load('500 150px Jost').then(makeWords, makeWords)

  /** Lets the graphics card build shaders on its own threads, so the page stays responsive meanwhile */
  const prepare = (what: Object3D, into: WebGLRenderTarget | null) => {
    // three.js sorts and lights nothing here, but skips hidden objects: show it for the moment of compiling
    const was = what.visible
    what.visible = true
    renderer.setRenderTarget(into)
    const done = renderer.compileAsync(what, camera)
    renderer.setRenderTarget(null)
    what.visible = was
    return done
  }
  const begin = async () => {
    aim()
    // The world this page opens on comes first
    const order = [0, 1, 2, 3].sort((i, j) => goal.w.getComponent(j) - goal.w.getComponent(i))
    await Promise.all([prepare(worlds[order[0]].mesh, target), prepare(copyScene, picture), prepare(pick.scene, bright), prepare(blur.scene, glowMap), prepare(lens.scene, null)])
    if (stopped) return
    worlds[order[0]].ready = true
    last = performance.now()
    if (still) request()
    else id = requestAnimationFrame(loop)
    onReady()
    await prepare(scene, picture)
    spaceReady = true
    specks.visible = true
    if (still) request()
    for (const i of order.slice(1)) {
      if (stopped) return
      await prepare(worlds[i].mesh, target)
      worlds[i].ready = true
      if (still) request()
    }
  }
  specks.visible = false
  void begin()

  return () => {
    stopped = true
    cancelAnimationFrame(id)
    sizes.disconnect()
    layout.disconnect()
    swaps.disconnect()
    window.removeEventListener('pointermove', onMove)
    window.removeEventListener('scroll', onScroll)
    unwatch()
    renderer.dispose()
  }
}
