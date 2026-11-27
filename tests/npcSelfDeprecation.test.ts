import { describe, it, expect } from 'vitest'
import { SELFDEPRECATIONS, selfDeprecationOf, selfDeprecationLine, selfDeprecationLevel, isSelfDeprecating, selfDeprecationIds } from '../shared/social/npcSelfDeprecation'

describe('NPC 自贬', () => {
  it('每人都有自贬记录', () => {
    for (const key of Object.keys(SELFDEPRECATIONS)) {
      const v = selfDeprecationOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('selfDeprecationOf 返回副本，未知给 null', () => {
    const key = Object.keys(SELFDEPRECATIONS)[0]
    const v = selfDeprecationOf(key)!
    v.text = '污染'
    expect(selfDeprecationOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(selfDeprecationOf(bad)).toBeNull()
      expect(selfDeprecationLine(bad)).toBe('')
      expect(selfDeprecationLevel(bad)).toBe(0)
      expect(isSelfDeprecating(bad)).toBe(false)
    }
  })

  it('selfDeprecationIds 与表键一致', () => {
    expect(selfDeprecationIds()).toEqual(Object.keys(SELFDEPRECATIONS))
  })

  it('selfDeprecationLevel / isSelfDeprecating 一致', () => {
    for (const key of Object.keys(SELFDEPRECATIONS)) expect(selfDeprecationLevel(key)).toBe(selfDeprecationOf(key)!.level)
    const hit = Object.keys(SELFDEPRECATIONS).find((k) => selfDeprecationLevel(k) >= 6)!
    expect(isSelfDeprecating(hit)).toBe(true)
    expect(isSelfDeprecating('nope')).toBe(false)
  })

  it('selfDeprecationLine 含文字', () => {
    const key = Object.keys(SELFDEPRECATIONS)[0]
    expect(selfDeprecationLine(key)).toContain(selfDeprecationOf(key)!.text)
  })
})
