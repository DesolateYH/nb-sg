import { describe, it, expect } from 'vitest'
import { TRUSTINGNATURES, trustingNatureOf, trustingNatureLine, trustingNatureLevel, isTrustingNature, trustingNatureIds } from '../shared/social/npcTrustingNature'

describe('NPC 天生轻信', () => {
  it('每人都有天生轻信记录', () => {
    for (const key of Object.keys(TRUSTINGNATURES)) {
      const v = trustingNatureOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('trustingNatureOf 返回副本，未知给 null', () => {
    const key = Object.keys(TRUSTINGNATURES)[0]
    const v = trustingNatureOf(key)!
    v.text = '污染'
    expect(trustingNatureOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(trustingNatureOf(bad)).toBeNull()
      expect(trustingNatureLine(bad)).toBe('')
      expect(trustingNatureLevel(bad)).toBe(0)
      expect(isTrustingNature(bad)).toBe(false)
    }
  })

  it('trustingNatureIds 与表键一致', () => {
    expect(trustingNatureIds()).toEqual(Object.keys(TRUSTINGNATURES))
  })

  it('trustingNatureLevel / isTrustingNature 一致', () => {
    for (const key of Object.keys(TRUSTINGNATURES)) expect(trustingNatureLevel(key)).toBe(trustingNatureOf(key)!.level)
    const hit = Object.keys(TRUSTINGNATURES).find((k) => trustingNatureLevel(k) >= 6)!
    expect(isTrustingNature(hit)).toBe(true)
    expect(isTrustingNature('nope')).toBe(false)
  })

  it('trustingNatureLine 含文字', () => {
    const key = Object.keys(TRUSTINGNATURES)[0]
    expect(trustingNatureLine(key)).toContain(trustingNatureOf(key)!.text)
  })
})
