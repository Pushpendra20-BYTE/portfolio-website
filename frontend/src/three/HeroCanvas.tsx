import { useEffect, useLayoutEffect, useRef } from 'react'
import { useTheme } from '../lib/theme'

const vertex = /* glsl */ `
  attribute vec2 position;
  varying vec2 vUv;
  void main() {
    vUv = position * 0.5 + 0.5;
    gl_Position = vec4(position, 0.0, 1.0);
  }
`

// Domain-warped fbm noise: slow liquid bands with glowing ridges that bend toward the pointer.
const fragment = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform float uTime;
  uniform vec2 uRes;
  uniform vec2 uMouse;
  uniform float uScroll;
  uniform vec3 uBg;
  uniform vec3 uInk;
  uniform vec3 uAccent;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
  }
  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 r = mat2(0.8, -0.6, 0.6, 0.8);
    for (int i = 0; i < 5; i++) {
      v += a * noise(p);
      p = r * p * 2.02;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 uv = vUv;
    float aspect = uRes.x / uRes.y;
    vec2 p = (uv - 0.5) * vec2(aspect, 1.0) * 2.2;

    vec2 m = (uMouse - 0.5) * vec2(aspect, 1.0) * 2.2;
    float md = length(p - m);
    p += normalize(p - m + 0.0001) * 0.18 * exp(-md * 1.6);

    float t = uTime * 0.06 + uScroll * 0.6;
    vec2 q = vec2(fbm(p + t), fbm(p + vec2(5.2, 1.3) - t));
    vec2 r = vec2(fbm(p + 3.2 * q + vec2(1.7, 9.2) + t * 1.4), fbm(p + 3.2 * q + vec2(8.3, 2.8) - t));
    float f = fbm(p + 2.6 * r);

    float ridge = smoothstep(0.035, 0.0, abs(f - 0.52)) * 0.85;
    float ridge2 = smoothstep(0.02, 0.0, abs(f - 0.62)) * 0.4;

    vec3 col = uBg;
    col = mix(col, uInk, smoothstep(0.25, 0.95, f) * 0.22);
    col = mix(col, uAccent, clamp(length(q) * 0.35 * f, 0.0, 1.0) * 0.22);
    // Mix (not add) so ridges read on both the dark and the light background
    col = mix(col, uAccent, clamp((ridge + ridge2) * (0.55 + 0.45 * exp(-md * 0.9)), 0.0, 1.0));

    float vig = smoothstep(1.35, 0.2, length((uv - 0.5) * vec2(1.0, 1.25)));
    col = mix(uBg, col, vig);
    col = mix(col, uBg, smoothstep(0.35, 0.0, uv.y));

    gl_FragColor = vec4(col, 1.0);
  }
`

const palette = {
  dark: { bg: '#08080a', ink: '#3a3a44', accent: '#d4ff5a' },
  light: { bg: '#f2efe8', ink: '#c9c3b6', accent: '#6a9a12' },
}

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255) as [number, number, number]

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const s = gl.createShader(type)!
  gl.shaderSource(s, src)
  gl.compileShader(s)
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? 'shader error')
  return s
}

/** Full-screen WebGL shader. `active` pauses rendering when the hero is off screen. */
export default function HeroCanvas({ active = true }: { active?: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const { theme } = useTheme()
  const state = useRef({ active, theme })
  useLayoutEffect(() => {
    state.current = { active, theme }
  }, [active, theme])

  useEffect(() => {
    const el = canvas.current!
    const gl = el.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'high-performance' })
    if (!gl || gl.isContextLost()) return

    const prog = gl.createProgram()!
    try {
      gl.attachShader(prog, compile(gl, gl.VERTEX_SHADER, vertex))
      gl.attachShader(prog, compile(gl, gl.FRAGMENT_SHADER, fragment))
      gl.linkProgram(prog)
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog) ?? 'link error')
    } catch (err) {
      // No shader, no problem: the hero still has its CSS gradient behind it.
      console.warn('Hero shader disabled:', err)
      return
    }
    gl.useProgram(prog)

    const buf = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buf)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const pos = gl.getAttribLocation(prog, 'position')
    gl.enableVertexAttribArray(pos)
    gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 0, 0)

    const u = (n: string) => gl.getUniformLocation(prog, n)
    const uTime = u('uTime'), uRes = u('uRes'), uMouse = u('uMouse'), uScroll = u('uScroll')
    const uBg = u('uBg'), uInk = u('uInk'), uAccent = u('uAccent')

    const mouse = { x: 0.5, y: 0.6, tx: 0.5, ty: 0.6 }
    const onMove = (e: PointerEvent) => {
      mouse.tx = e.clientX / window.innerWidth
      mouse.ty = 1 - e.clientY / window.innerHeight
    }
    window.addEventListener('pointermove', onMove)

    const resize = () => {
      // Phones get a lighter render target: the field is soft, so it still looks sharp
      const dpr = window.innerWidth < 768 ? Math.min(window.devicePixelRatio, 1) * 0.75 : Math.min(window.devicePixelRatio, 1.5)
      el.width = Math.floor(el.clientWidth * dpr)
      el.height = Math.floor(el.clientHeight * dpr)
      gl.viewport(0, 0, el.width, el.height)
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(el)

    let raf = 0
    let time = 0
    let last = performance.now()
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame)
      const dt = Math.min((now - last) / 1000, 0.05)
      last = now
      if (!state.current.active || document.hidden) return
      time += dt
      mouse.x += (mouse.tx - mouse.x) * 0.05
      mouse.y += (mouse.ty - mouse.y) * 0.05
      const c = palette[state.current.theme]
      gl.uniform1f(uTime, time)
      gl.uniform2f(uRes, el.width, el.height)
      gl.uniform2f(uMouse, mouse.x, mouse.y)
      gl.uniform1f(uScroll, window.scrollY / window.innerHeight)
      gl.uniform3fv(uBg, rgb(c.bg))
      gl.uniform3fv(uInk, rgb(c.ink))
      gl.uniform3fv(uAccent, rgb(c.accent))
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }
    raf = requestAnimationFrame(frame)

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      window.removeEventListener('pointermove', onMove)
      gl.deleteBuffer(buf)
      gl.deleteProgram(prog)
    }
  }, [])

  return <canvas ref={canvas} className="absolute inset-0 h-full w-full" aria-hidden />
}
