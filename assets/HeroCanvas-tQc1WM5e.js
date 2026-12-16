import{F as e,R as t,f as n,p as r}from"./index-v7kCldGc.js";var i=t(e(),1),a=n(),o=`
  attribute vec2 position;
  varying vec2 vUv;
  void main() {
    vUv = position * 0.5 + 0.5;
    gl_Position = vec4(position, 0.0, 1.0);
  }
`,s=`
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
`,c={dark:{bg:`#08080a`,ink:`#3a3a44`,accent:`#d4ff5a`},light:{bg:`#f2efe8`,ink:`#c9c3b6`,accent:`#6a9a12`}},l=e=>[1,3,5].map(t=>parseInt(e.slice(t,t+2),16)/255);function u(e,t,n){let r=e.createShader(t);if(e.shaderSource(r,n),e.compileShader(r),!e.getShaderParameter(r,e.COMPILE_STATUS))throw Error(e.getShaderInfoLog(r)??`shader error`);return r}function d({active:e=!0}){let t=(0,i.useRef)(null),{theme:n}=r(),d=(0,i.useRef)({active:e,theme:n});return(0,i.useLayoutEffect)(()=>{d.current={active:e,theme:n}},[e,n]),(0,i.useEffect)(()=>{let e=t.current,n=e.getContext(`webgl`,{antialias:!1,alpha:!1,powerPreference:`high-performance`});if(!n||n.isContextLost())return;let r=n.createProgram();try{if(n.attachShader(r,u(n,n.VERTEX_SHADER,o)),n.attachShader(r,u(n,n.FRAGMENT_SHADER,s)),n.linkProgram(r),!n.getProgramParameter(r,n.LINK_STATUS))throw Error(n.getProgramInfoLog(r)??`link error`)}catch(e){console.warn(`Hero shader disabled:`,e);return}n.useProgram(r);let i=n.createBuffer();n.bindBuffer(n.ARRAY_BUFFER,i),n.bufferData(n.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),n.STATIC_DRAW);let a=n.getAttribLocation(r,`position`);n.enableVertexAttribArray(a),n.vertexAttribPointer(a,2,n.FLOAT,!1,0,0);let f=e=>n.getUniformLocation(r,e),p=f(`uTime`),m=f(`uRes`),h=f(`uMouse`),g=f(`uScroll`),_=f(`uBg`),v=f(`uInk`),y=f(`uAccent`),b={x:.5,y:.6,tx:.5,ty:.6},x=e=>{b.tx=e.clientX/window.innerWidth,b.ty=1-e.clientY/window.innerHeight};window.addEventListener(`pointermove`,x);let S=()=>{let t=window.innerWidth<768?Math.min(window.devicePixelRatio,1)*.75:Math.min(window.devicePixelRatio,1.5);e.width=Math.floor(e.clientWidth*t),e.height=Math.floor(e.clientHeight*t),n.viewport(0,0,e.width,e.height)};S();let C=new ResizeObserver(S);C.observe(e);let w=0,T=0,E=performance.now(),D=t=>{w=requestAnimationFrame(D);let r=Math.min((t-E)/1e3,.05);if(E=t,!d.current.active||document.hidden)return;T+=r,b.x+=(b.tx-b.x)*.05,b.y+=(b.ty-b.y)*.05;let i=c[d.current.theme];n.uniform1f(p,T),n.uniform2f(m,e.width,e.height),n.uniform2f(h,b.x,b.y),n.uniform1f(g,window.scrollY/window.innerHeight),n.uniform3fv(_,l(i.bg)),n.uniform3fv(v,l(i.ink)),n.uniform3fv(y,l(i.accent)),n.drawArrays(n.TRIANGLES,0,3)};return w=requestAnimationFrame(D),()=>{cancelAnimationFrame(w),C.disconnect(),window.removeEventListener(`pointermove`,x),n.deleteBuffer(i),n.deleteProgram(r)}},[]),(0,a.jsx)(`canvas`,{ref:t,className:`absolute inset-0 h-full w-full`,"aria-hidden":!0})}export{d as default};