import { describe, it, expect } from 'vitest'
import {
  SFX, SFX_THROTTLE_MS, SfxThrottle, clampVolume, voiceLength, type SfxId,
} from '../client/audio/sfx'

const IDS = Object.keys(SFX) as SfxId[]

describe('音色表', () => {
  it('每个音都至少有一层 —— 空数组等于按了没声', () => {
    for (const id of IDS) expect(SFX[id].length).toBeGreaterThan(0)
  })

  it('每一层都有正的时长与音量', () => {
    for (const id of IDS) {
      for (const v of SFX[id]) {
        expect(v.dur).toBeGreaterThan(0)
        expect(v.gain).toBeGreaterThan(0)
        expect(v.gain).toBeLessThanOrEqual(1)
      }
    }
  })

  it('没有一个音超过一秒 —— 战斗音效拖长了会互相叠成噪音', () => {
    for (const id of IDS) expect(voiceLength(SFX[id])).toBeLessThanOrEqual(1)
  })

  it('起音不长于整段 —— attack 比 dur 还大的话包络永远升不完，'
    + '听起来是一声闷响', () => {
    for (const id of IDS) {
      for (const v of SFX[id]) expect(v.attack).toBeLessThan(v.dur)
    }
  })

  it('频率都在人耳范围里', () => {
    for (const id of IDS) {
      for (const v of SFX[id]) {
        expect(v.freq).toBeGreaterThan(20)
        expect(v.freq).toBeLessThan(20000)
        if (v.freqTo !== undefined) {
          expect(v.freqTo).toBeGreaterThan(20)
          expect(v.freqTo).toBeLessThan(20000)
        }
      }
    }
  })

  it('打击与拾取这几个最常响的都在表里', () => {
    for (const id of ['hit', 'cast', 'levelup', 'pickup', 'coin', 'die'] as const) {
      expect(SFX[id]).toBeDefined()
    }
  })
})

describe('SfxThrottle', () => {
  it('第一声放行', () => {
    expect(new SfxThrottle().allow('hit', 1000)).toBe(true)
  })

  it('同一个音在窗口内只响一次 —— 一发群攻打中五只怪会同时触发五声，'
    + '叠起来是爆音而不是五次打击', () => {
    const t = new SfxThrottle()
    t.allow('hit', 1000)
    expect(t.allow('hit', 1000 + SFX_THROTTLE_MS - 1)).toBe(false)
  })

  it('窗口过了再响', () => {
    const t = new SfxThrottle()
    t.allow('hit', 1000)
    expect(t.allow('hit', 1000 + SFX_THROTTLE_MS)).toBe(true)
  })

  it('不同的音互不影响 —— 打击压住了拾取声就等于漏掉一次反馈', () => {
    const t = new SfxThrottle()
    t.allow('hit', 1000)
    expect(t.allow('pickup', 1000)).toBe(true)
  })
})

describe('clampVolume', () => {
  it('夹在 0..1', () => {
    expect(clampVolume(-3)).toBe(0)
    expect(clampVolume(2)).toBe(1)
    expect(clampVolume(0.4)).toBeCloseTo(0.4)
  })

  it('非数字当作默认值 —— localStorage 里存的是字符串，'
    + '被人改成 "loud" 之后不能把整个音频链路弄哑', () => {
    expect(clampVolume(Number('loud'))).toBeGreaterThan(0)
  })
})
