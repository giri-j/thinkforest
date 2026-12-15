'use client'

/* 김이 나는 커피 — Contact 왼쪽 아래.
   사진(나무 머그) 위에 WebGL로 김을 그린다. 김은 잔 입구에서 피어올라 위로 갈수록 흔들리며 퍼지고 흐려진다.
   · 마우스(손가락)를 움직이면 지나간 자리에 작은 소용돌이가 생기고, 김과 함께 떠오르다 2초쯤 뒤 잦아든다.
   · 누르면 잔에서 김이 잠깐 더 나와, 그 한 덩이가 천천히 올라가며 흩어진다.
   · 화면 밖에 있으면 멈추고, 움직임 줄이기 설정이면 멈춘 김 한 장만 그린다. WebGL이 없으면 사진만 보인다.
   (animorio 'Coffee steam background'의 동작을 참고해 새로 만든 코드 — 원본 코드는 쓰지 않았다) */

import { useEffect, useRef } from 'react'
import s from './ContactSection.module.css'

/* 잔 입구(거품 가운데) — 상자 폭·높이에 대한 비율. y는 위에서부터.
   상자는 4:5, 누끼 이미지(정사각)는 아래에 붙고 위 20%는 김이 올라갈 빈 공간 */
const MOUTH = { x: 0.517, y: 0.331, w: 0.38 }
const EDDIES = 10    // 동시에 살아 있는 소용돌이 수
const EDDY_LIFE = 1.8 // 소용돌이가 잦아드는 시간(초)
const PUFF_TIME = 4.5 // 누른 뒤 더 나온 김 한 덩이가 위로 올라가 사라지는 시간(초)

const VERT = `
attribute vec2 aPos;
varying vec2 vUv;
void main() { vUv = aPos * 0.5 + 0.5; gl_Position = vec4(aPos, 0.0, 1.0); }
`

const FRAG = `
precision highp float;
varying vec2 vUv;
uniform float uTime, uAspect, uPuff; // uPuff: 누른 뒤 지난 시간(초), 음수면 없음
uniform vec3 uMouth;               // x, y(아래에서부터), 입구 폭
uniform vec4 uEddy[${EDDIES}];     // 위치 xy, 밀린 방향 zw
uniform float uAge[${EDDIES}];     // 생긴 뒤 지난 시간(초), 음수면 비어 있음

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 4; i++) { v += a * noise(p); p = p * 2.03 + vec2(1.7, 9.2); a *= 0.5; }
  return v;
}

void main() {
  vec2 uv = vUv;
  float h = uv.y - uMouth.y; // 잔 입구에서 잰 높이
  if (h < -0.03) { gl_FragColor = vec4(0.0); return; }

  // 마우스가 남긴 소용돌이 — 김과 함께 떠오르며, 중심을 도는 방향 + 밀린 방향으로 김을 비튼다
  vec2 bend = vec2(0.0);
  for (int i = 0; i < ${EDDIES}; i++) {
    float age = uAge[i];
    if (age < 0.0) continue;
    vec2 c = uEddy[i].xy + vec2(0.0, age * 0.05);
    vec2 d = vec2((uv.x - c.x) * uAspect, uv.y - c.y);
    float r2 = dot(d, d);
    float life = exp(-age * 2.2);
    float fall = exp(-r2 / 0.006) * life;
    bend += vec2(-d.y, d.x) * fall * 2.6 + uEddy[i].zw * fall * 0.02;
  }

  float t = uTime * 0.16;
  vec2 p = vec2((uv.x - uMouth.x) * uAspect, h) + bend;

  // 위로 갈수록 크게 흔들리는 김 기둥
  float sway = (fbm(vec2(h * 2.2 - t * 0.8, 4.1)) - 0.5) * h * 1.3;
  // 누르면 잔에서 김이 0.7초쯤 더 나온다 — 그 한 덩이가 김 결과 같은 속도로 올라가며 옅어진다
  float burst = 0.0;
  if (uPuff >= 0.0) {
    float hi = uPuff * 0.105, lo = (uPuff - 0.7) * 0.105;
    burst = smoothstep(lo - 0.05, lo + 0.02, h) * (1.0 - smoothstep(hi - 0.02, hi + 0.05, h)) * exp(-uPuff * 0.45);
  }

  float width = (uMouth.z * 0.32 + h * 0.3) * (1.0 + burst * 0.2);
  float column = exp(-pow((p.x - sway) / width, 2.0));

  // 김 결 — 위로 흘러가는 잡음을 두 번 비틀고, 가운데가 진한 가닥으로 접는다
  vec2 q = vec2(p.x * 4.0, p.y * 2.6 - t * 1.7);
  vec2 w = vec2(fbm(q + vec2(0.0, t * 0.6)), fbm(q + vec2(5.2, 1.3) - t * 0.4));
  float f = fbm(q + w * 1.7);
  f = 1.0 - abs(2.0 * f - 1.0);
  f = pow(f, 3.2);

  float fadeIn = smoothstep(-0.03, 0.07, h);
  float fadeOut = 1.0 - smoothstep(0.1, 0.4, h);
  float a = f * column * fadeIn * fadeOut * 0.8 * (1.0 + burst * 0.7);
  a = clamp(a, 0.0, 0.85);

  vec3 col = mix(vec3(1.0, 0.9, 0.78), vec3(1.0, 0.98, 0.95), smoothstep(0.0, 0.35, h)); // 아래는 따뜻하게, 위는 하얗게
  gl_FragColor = vec4(col * a, a); // premultiplied
}
`

export default function CoffeeSteam() {
  const boxRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const box = boxRef.current, canvas = canvasRef.current
    if (!box || !canvas) return
    const gl = canvas.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: false })
    if (!gl) return // WebGL이 없으면 사진만

    const make = (type: number, src: string) => {
      const sh = gl.createShader(type)!
      gl.shaderSource(sh, src)
      gl.compileShader(sh)
      return sh
    }
    const prog = gl.createProgram()!
    gl.attachShader(prog, make(gl.VERTEX_SHADER, VERT))
    gl.attachShader(prog, make(gl.FRAGMENT_SHADER, FRAG))
    gl.linkProgram(prog)
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return
    gl.useProgram(prog)

    // 화면을 덮는 삼각형 하나
    const buf = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buf)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const aPos = gl.getAttribLocation(prog, 'aPos')
    gl.enableVertexAttribArray(aPos)
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0)

    const U = (n: string) => gl.getUniformLocation(prog, n)
    const uTime = U('uTime'), uAspect = U('uAspect'), uPuff = U('uPuff'), uMouth = U('uMouth')
    const uEddy = U('uEddy'), uAge = U('uAge')
    gl.uniform3f(uMouth, MOUTH.x, 1 - MOUTH.y, MOUTH.w)
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)

    const eddy = new Float32Array(EDDIES * 4)
    const age = new Float32Array(EDDIES).fill(-1)
    let next = 0, puffAt = -99, time = 0

    // 캔버스는 화면 픽셀의 절반 해상도 — 김은 부드러워서 충분하고 가볍다
    const resize = () => {
      const r = box.getBoundingClientRect()
      const k = Math.min(window.devicePixelRatio || 1, 2) * 0.5
      canvas.width = Math.max(1, Math.round(r.width * k))
      canvas.height = Math.max(1, Math.round(r.height * k))
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.uniform1f(uAspect, r.width / r.height)
    }
    resize()

    const draw = () => {
      const puff = time - puffAt < PUFF_TIME ? time - puffAt : -1
      gl.uniform1f(uTime, time)
      gl.uniform1f(uPuff, puff)
      gl.uniform4fv(uEddy, eddy)
      gl.uniform1fv(uAge, age)
      gl.clearColor(0, 0, 0, 0)
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }

    // 움직임 줄이기: 멈춘 김 한 장
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      time = 7.3
      draw()
      const ro = new ResizeObserver(() => { resize(); draw() })
      ro.observe(box)
      return () => ro.disconnect()
    }

    let raf = 0, last = 0, visible = false
    const loop = (now: number) => {
      const dt = Math.min((now - last) / 1000, 1 / 20)
      last = now
      time += dt
      for (let i = 0; i < EDDIES; i++) if (age[i] >= 0) age[i] = age[i] + dt > EDDY_LIFE ? -1 : age[i] + dt
      draw()
      raf = visible ? requestAnimationFrame(loop) : 0
    }
    const start = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(loop) } }

    // 지나간 자리에 소용돌이를 남긴다 (조금씩 띄엄띄엄)
    let px = -1, py = -1, pt = 0
    const onMove = (e: PointerEvent) => {
      const r = box.getBoundingClientRect()
      const x = (e.clientX - r.left) / r.width, y = 1 - (e.clientY - r.top) / r.height
      const now = performance.now()
      if (px >= 0) {
        const dx = x - px, dy = y - py, dtm = Math.max(now - pt, 8) / 1000
        if (Math.hypot(dx * r.width, dy * r.height) > 22) {
          const i = next++ % EDDIES
          eddy.set([x, y, Math.max(-3, Math.min(3, dx / dtm)), Math.max(-3, Math.min(3, dy / dtm))], i * 4)
          age[i] = 0
          px = x; py = y; pt = now
        }
      } else { px = x; py = y; pt = now }
    }
    const onLeave = () => { px = -1 }
    const onDown = () => { puffAt = time }

    box.addEventListener('pointermove', onMove)
    box.addEventListener('pointerleave', onLeave)
    box.addEventListener('pointerdown', onDown)

    const io = new IntersectionObserver(([en]) => {
      visible = en.isIntersecting
      if (visible) start()
    })
    io.observe(box)
    const ro = new ResizeObserver(resize)
    ro.observe(box)

    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
      ro.disconnect()
      box.removeEventListener('pointermove', onMove)
      box.removeEventListener('pointerleave', onLeave)
      box.removeEventListener('pointerdown', onDown)
    }
  }, [])

  return (
    <div ref={boxRef} className={s.coffee}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className={s.coffeeImg} src="/images/contact/coffee.webp" alt="숲 그림이 새겨진 나무 머그에 담긴 라테" width={800} height={800} loading="lazy" />
      <canvas ref={canvasRef} className={s.coffeeSteam} aria-hidden="true" />
    </div>
  )
}
