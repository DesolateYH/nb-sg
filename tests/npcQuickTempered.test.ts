import { describe, it, expect } from 'vitest'
import { QUICKTEMPEREDS, quickTemperedOf, quickTemperedLine, quickTemperedLevel, isQuickTempered, quickTemperedIds } from '../shared/social/npcQuickTempered'

describe('NPC 急躁', () => {
  it('每人都有急躁记录', () => {
    for (const key of Object.keys(QUICKTEMPEREDS)) {
      const v = quickTemperedOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('quickTemperedOf 返回副本，未知给 null', () => {
    const key = Object.keys(QUICKTEMPEREDS)[0]
    const v = quickTemperedOf(key)!
    v.text = '污染'
    expect(quickTemperedOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(quickTemperedOf(bad)).toBeNull()
      expect(quickTemperedLine(bad)).toBe('')
      expect(quickTemperedLevel(bad)).toBe(0)
      expect(isQuickTempered(bad)).toBe(false)
    }
  })

  it('quickTemperedIds 与表键一致', () => {
    expect(quickTemperedIds()).toEqual(Object.keys(QUICKTEMPEREDS))
  })

  it('quickTemperedLevel / isQuickTempered 一致', () => {
    for (const key of Object.keys(QUICKTEMPEREDS)) expect(quickTemperedLevel(key)).toBe(quickTemperedOf(key)!.level)
    const hit = Object.keys(QUICKTEMPEREDS).find((k) => quickTemperedLevel(k) >= 7)!
    expect(isQuickTempered(hit)).toBe(true)
    expect(isQuickTempered('nope')).toBe(false)
  })

  it('quickTemperedLine 含文字', () => {
    const key = Object.keys(QUICKTEMPEREDS)[0]
    expect(quickTemperedLine(key)).toContain(quickTemperedOf(key)!.text)
  })
})
