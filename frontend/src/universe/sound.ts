import { mood } from './mood'

/** Ambient sound made on the spot: a low chord for space, filtered noise for wind, water and sand. No audio files. */
let ctx: AudioContext | null = null
let master: GainNode | null = null
let timer = 0

function build() {
  ctx = new AudioContext()
  const c = ctx
  master = c.createGain()
  master.gain.value = 0
  master.connect(c.destination)
  const out = master

  const noise = c.createBuffer(1, c.sampleRate * 4, c.sampleRate)
  const data = noise.getChannelData(0)
  let brown = 0
  for (let i = 0; i < data.length; i++) {
    brown = (brown + (Math.random() * 2 - 1) * 0.02) / 1.02
    data[i] = brown * 3.5
  }
  const hiss = (type: BiquadFilterType, frequency: number, sway: number) => {
    const source = c.createBufferSource()
    source.buffer = noise
    source.loop = true
    const filter = c.createBiquadFilter()
    filter.type = type
    filter.frequency.value = frequency
    const lfo = c.createOscillator()
    lfo.frequency.value = 0.09 + Math.random() * 0.06
    const depth = c.createGain()
    depth.gain.value = sway
    lfo.connect(depth).connect(filter.frequency)
    const gain = c.createGain()
    gain.gain.value = 0
    source.connect(filter).connect(gain).connect(out)
    source.start()
    lfo.start()
    return gain
  }
  const wind = hiss('bandpass', 520, 260)
  const water = hiss('lowpass', 420, 180)
  const sand = hiss('bandpass', 1500, 700)
  const chord = c.createGain()
  chord.gain.value = 0
  chord.connect(out)
  for (const [f, v] of [[55, 0.5], [82.4, 0.3], [110.3, 0.22], [164.8, 0.1]]) {
    const o = c.createOscillator()
    o.type = 'sine'
    o.frequency.value = f
    const g = c.createGain()
    g.gain.value = v
    o.connect(g).connect(chord)
    o.start()
  }
  timer = window.setInterval(() => {
    const set = (g: GainNode, v: number) => g.gain.setTargetAtTime(v, c.currentTime, 0.5)
    set(chord, 0.05 + mood.space * 0.22 + mood.ocean * mood.sink * 0.12)
    set(wind, mood.air * 0.9)
    set(water, mood.ocean * (0.7 + mood.sink * 0.5))
    set(sand, mood.dust * 0.7)
  }, 250)
}

export function setSound(on: boolean) {
  if (on && !ctx) build()
  if (!ctx || !master) return
  void ctx.resume()
  master.gain.setTargetAtTime(on ? 0.5 : 0, ctx.currentTime, 0.6)
  if (!on) {
    window.clearInterval(timer)
    const old = ctx
    ctx = master = null
    window.setTimeout(() => void old.close(), 2500)
  }
}
