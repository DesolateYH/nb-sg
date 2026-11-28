import { describe, it, expect } from 'vitest'
import { WAVERINGS, waveringOf, waveringLine, waveringLevel, isWavering, waveringIds } from '../shared/social/npcWavering'

describe('NPC 摇摆', () => {
  it('每人都有摇摆记录', () => {
    for (const key of Object.keys(WAVERINGS)) {
      const v = waveringOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('waveringOf 返回副本，未知给 null', () => {
    const key = Object.keys(WAVERINGS)[0]
    const v = waveringOf(key)!
    v.text = '污染'
    expect(waveringOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(waveringOf(bad)).toBeNull()
      expect(waveringLine(bad)).toBe('')
      expect(waveringLevel(bad)).toBe(0)
      expect(isWavering(bad)).toBe(false)
    }
  })

  it('waveringIds 与表键一致', () => {
    expect(waveringIds()).toEqual(Object.keys(WAVERINGS))
  })

  it('waveringLevel / isWavering 一致', () => {
    for (const key of Object.keys(WAVERINGS)) expect(waveringLevel(key)).toBe(waveringOf(key)!.level)
    const hit = Object.keys(WAVERINGS).find((k) => waveringLevel(k) >= 6)!
    expect(isWavering(hit)).toBe(true)
    expect(isWavering('nope')).toBe(false)
  })

  it('waveringLine 含文字', () => {
    const key = Object.keys(WAVERINGS)[0]
    expect(waveringLine(key)).toContain(waveringOf(key)!.text)
  })
})
