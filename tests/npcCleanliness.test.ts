import { describe, it, expect } from 'vitest'
import { CLEANLINESSES, cleanlinessOf, cleanlinessLine, cleanlinessLevel, isClean, cleanlinessIds } from '../shared/social/npcCleanliness'

describe('NPC 整洁', () => {
  it('每人都有整洁记录', () => {
    for (const key of Object.keys(CLEANLINESSES)) {
      const v = cleanlinessOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('cleanlinessOf 返回副本，未知给 null', () => {
    const key = Object.keys(CLEANLINESSES)[0]
    const v = cleanlinessOf(key)!
    v.text = '污染'
    expect(cleanlinessOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(cleanlinessOf(bad)).toBeNull()
      expect(cleanlinessLine(bad)).toBe('')
      expect(cleanlinessLevel(bad)).toBe(0)
      expect(isClean(bad)).toBe(false)
    }
  })

  it('cleanlinessIds 与表键一致', () => {
    expect(cleanlinessIds()).toEqual(Object.keys(CLEANLINESSES))
  })

  it('cleanlinessLevel / isClean 一致', () => {
    for (const key of Object.keys(CLEANLINESSES)) expect(cleanlinessLevel(key)).toBe(cleanlinessOf(key)!.level)
    const hit = Object.keys(CLEANLINESSES).find((k) => cleanlinessLevel(k) >= 7)!
    expect(isClean(hit)).toBe(true)
    expect(isClean('nope')).toBe(false)
  })

  it('cleanlinessLine 含文字', () => {
    const key = Object.keys(CLEANLINESSES)[0]
    expect(cleanlinessLine(key)).toContain(cleanlinessOf(key)!.text)
  })
})
