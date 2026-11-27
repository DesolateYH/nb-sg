import { describe, it, expect } from 'vitest'
import { VACILLATINGS, vacillatingOf, vacillatingLine, vacillatingLevel, isVacillating, vacillatingIds } from '../shared/social/npcVacillating'

describe('NPC 犹豫不决', () => {
  it('每人都有犹豫不决记录', () => {
    for (const key of Object.keys(VACILLATINGS)) {
      const v = vacillatingOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('vacillatingOf 返回副本，未知给 null', () => {
    const key = Object.keys(VACILLATINGS)[0]
    const v = vacillatingOf(key)!
    v.text = '污染'
    expect(vacillatingOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(vacillatingOf(bad)).toBeNull()
      expect(vacillatingLine(bad)).toBe('')
      expect(vacillatingLevel(bad)).toBe(0)
      expect(isVacillating(bad)).toBe(false)
    }
  })

  it('vacillatingIds 与表键一致', () => {
    expect(vacillatingIds()).toEqual(Object.keys(VACILLATINGS))
  })

  it('vacillatingLevel / isVacillating 一致', () => {
    for (const key of Object.keys(VACILLATINGS)) expect(vacillatingLevel(key)).toBe(vacillatingOf(key)!.level)
    const hit = Object.keys(VACILLATINGS).find((k) => vacillatingLevel(k) >= 6)!
    expect(isVacillating(hit)).toBe(true)
    expect(isVacillating('nope')).toBe(false)
  })

  it('vacillatingLine 含文字', () => {
    const key = Object.keys(VACILLATINGS)[0]
    expect(vacillatingLine(key)).toContain(vacillatingOf(key)!.text)
  })
})
