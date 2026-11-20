import { describe, it, expect } from 'vitest'
import { pitchCents, detunedFreq } from '../client/audio/pitch'

describe('pitchCents 重复音音高抖动', () => {
  it('同一个种子永远给出同一个偏移 —— 抖动必须可复现', () => {
    expect(pitchCents(7, 80)).toBe(pitchCents(7, 80))
    expect(pitchCents(-3, 80)).toBe(pitchCents(-3, 80))
  })

  it('不同种子给出不同偏移，且都夹在 ±span 内', () => {
    const seen = new Set<number>()
    for (let seed = 0; seed < 40; seed++) {
      const c = pitchCents(seed, 80)
      expect(c).toBeGreaterThanOrEqual(-80)
      expect(c).toBeLessThanOrEqual(80)
      seen.add(c)
    }
    expect(seen.size).toBeGreaterThan(20)
  })

  it('零跨度与非有限输入都退化为 0，不把 NaN 送进频率', () => {
    expect(pitchCents(5, 0)).toBe(0)
    expect(pitchCents(Number.NaN, 80)).toBe(0)
    expect(pitchCents(5, Number.NaN)).toBe(0)
    expect(pitchCents(5, Infinity)).toBe(0)
  })

  it('超大但仍有限的种子不会溢出成 NaN，仍在 ±span 内', () => {
    for (const s of [1e300, 1e308, Number.MAX_VALUE]) {
      const c = pitchCents(s, 80)
      expect(Number.isFinite(c)).toBe(true)
      expect(c).toBeGreaterThanOrEqual(-80)
      expect(c).toBeLessThanOrEqual(80)
    }
  })
})

describe('detunedFreq 按音分移调', () => {
  it('±1200 音分为升/降一个八度，0 音分原样', () => {
    expect(detunedFreq(440, 1200)).toBeCloseTo(880, 6)
    expect(detunedFreq(440, -1200)).toBeCloseTo(220, 6)
    expect(detunedFreq(440, 0)).toBe(440)
  })

  it('非有限频率、非正频率、非有限音分有确定退化值', () => {
    expect(detunedFreq(Number.NaN, 100)).toBe(0)
    expect(detunedFreq(Infinity, 100)).toBe(0)
    expect(detunedFreq(-440, 100)).toBe(0)
    expect(detunedFreq(440, Number.NaN)).toBe(440)
    expect(detunedFreq(440, Infinity)).toBe(440)
  })

  it('按音分移调后仍在人耳范围附近，不产生 0 或 NaN', () => {
    for (const seed of [0, 1, 2, 99]) {
      const f = detunedFreq(300, pitchCents(seed, 80))
      expect(Number.isFinite(f)).toBe(true)
      expect(f).toBeGreaterThan(200)
      expect(f).toBeLessThan(450)
    }
  })

  it('超大但仍有限的音分不会把频率变成 Infinity', () => {
    const f = detunedFreq(440, 1e9)
    expect(Number.isFinite(f)).toBe(true)
    expect(f).toBeGreaterThan(0)
  })

  it('超大有限频率乘音分后不会溢出成 Infinity', () => {
    for (const freq of [1e308, Number.MAX_VALUE]) {
      const r = detunedFreq(freq, 1200)
      expect(Number.isFinite(r)).toBe(true)
      expect(r).toBeGreaterThan(0)
    }
  })
})
