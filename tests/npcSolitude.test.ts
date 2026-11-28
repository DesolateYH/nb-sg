import { describe, it, expect } from 'vitest'
import { SOLITUDES, solitudeOf, solitudeLine, solitudeLevel, isSolitary, solitudeIds } from '../shared/social/npcSolitude'

describe('NPC 独处', () => {
  it('每人都有独处记录', () => {
    for (const key of Object.keys(SOLITUDES)) {
      const v = solitudeOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('solitudeOf 返回副本，未知给 null', () => {
    const key = Object.keys(SOLITUDES)[0]
    const v = solitudeOf(key)!
    v.text = '污染'
    expect(solitudeOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(solitudeOf(bad)).toBeNull()
      expect(solitudeLine(bad)).toBe('')
      expect(solitudeLevel(bad)).toBe(0)
      expect(isSolitary(bad)).toBe(false)
    }
  })

  it('solitudeIds 与表键一致', () => {
    expect(solitudeIds()).toEqual(Object.keys(SOLITUDES))
  })

  it('solitudeLevel / isSolitary 一致', () => {
    for (const key of Object.keys(SOLITUDES)) expect(solitudeLevel(key)).toBe(solitudeOf(key)!.level)
    const hit = Object.keys(SOLITUDES).find((k) => solitudeLevel(k) >= 6)!
    expect(isSolitary(hit)).toBe(true)
    expect(isSolitary('nope')).toBe(false)
  })

  it('solitudeLine 含文字', () => {
    const key = Object.keys(SOLITUDES)[0]
    expect(solitudeLine(key)).toContain(solitudeOf(key)!.text)
  })
})
