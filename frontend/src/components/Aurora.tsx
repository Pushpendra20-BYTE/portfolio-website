import { useEffect, useRef } from 'react'
import { reducedMotion } from '../lib/actions'
import { useTheme } from '../lib/theme'

const VERT = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'
// Three soft colour currents folded through each other, fading out towards the bottom
const FRAG = `precision mediump float;
uniform vec2 r;uniform float t;uniform vec2 m;uniform vec3 bg;uniform float k;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){vec2 u=gl_FragCoord.xy/r;vec2 q=vec2(u.x*r.x/r.y,u.y)*1.15+(m-.5)*.18;
float a=n(q*1.3+vec2(t*.10,-t*.06));float b=n(q*1.7+a*1.8+vec2(-t*.08,t*.09));float c=n(q*2.1+b*1.6-t*.05);
vec3 col=mix(vec3(.12,.22,1.),vec3(.06,.52,.92),smoothstep(.25,.8,b));
col=mix(col,vec3(1.,.40,.22),smoothstep(.52,.86,c)*.85);
float e=smoothstep(.22,.92,a*.55+b*.6)*smoothstep(.0,.55,u.y)*(1.-smoothstep(.86,1.1,u.y)*.35);
gl_FragColor=vec4(mix(bg,col,e*k),1.);}`

/** The moving light behind the hero. About 1 KB of shader, no library. Falls back to a CSS gradient. */
export default function Aurora() {
  const ref = useRef<HTMLCanvasElement>(null)
  const { theme } = useTheme()

  useEffect(() => {
    const canvas = ref.current
    const gl = canvas?.getContext('webgl', { antialias: false, powerPreference: 'low-power' })
    if (!canvas || !gl) return
    const program = gl.createProgram()
    for (const [type, source] of [
      [gl.VERTEX_SHADER, VERT],
      [gl.FRAGMENT_SHADER, FRAG],
    ] as const) {
      const shader = gl.createShader(type)
      if (!shader) return
      gl.shaderSource(shader, source)
      gl.compileShader(shader)
      gl.attachShader(program, shader)
    }
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return
    gl.useProgram(program)
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const p = gl.getAttribLocation(program, 'p')
    gl.enableVertexAttribArray(p)
    gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0)
    const at = (name: string) => gl.getUniformLocation(program, name)
    const [r, t, m] = [at('r'), at('t'), at('m')]
    const dark = theme === 'dark'
    gl.uniform3fv(at('bg'), dark ? [0.027, 0.031, 0.047] : [0.969, 0.973, 0.984])
    gl.uniform1f(at('k'), dark ? 0.82 : 0.42)

    const still = reducedMotion()
    const mouse = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 }
    let frame = 0
    let visible = true
    const draw = (ms: number) => {
      mouse.x += (mouse.tx - mouse.x) * 0.04
      mouse.y += (mouse.ty - mouse.y) * 0.04
      gl.uniform2f(r, canvas.width, canvas.height)
      gl.uniform2f(m, mouse.x, mouse.y)
      gl.uniform1f(t, 20 + ms / 1000)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
      frame = !still && visible ? requestAnimationFrame(draw) : 0
    }
    // The picture is soft, so half resolution is plenty and keeps phones cool
    const size = () => {
      canvas.width = Math.max(1, Math.round(canvas.clientWidth / 2))
      canvas.height = Math.max(1, Math.round(canvas.clientHeight / 2))
      gl.viewport(0, 0, canvas.width, canvas.height)
      if (!frame) draw(0)
    }
    const move = (e: PointerEvent) => {
      mouse.tx = e.clientX / window.innerWidth
      mouse.ty = 1 - e.clientY / window.innerHeight
    }
    const resize = new ResizeObserver(size)
    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible && !frame) frame = requestAnimationFrame(draw)
    })
    resize.observe(canvas)
    seen.observe(canvas)
    window.addEventListener('pointermove', move, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      resize.disconnect()
      seen.disconnect()
      window.removeEventListener('pointermove', move)
    }
  }, [theme])

  return <canvas key={theme} ref={ref} className="aurora" aria-hidden />
}
