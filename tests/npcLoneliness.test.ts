import { describe, it, expect } from 'vitest'
import { LONELINESSES, lonelinessOf, lonelinessLine, lonelinessLevel, isLonely, lonelinessIds } from '../shared/social/npcLoneliness'

describe('NPC 孤独', () => {
  it('每人都有孤独记录', () => {
    for (const key of Object.keys(LONELINESSES)) {
      const v = lonelinessOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('lonelinessOf 返回副本，未知给 null', () => {
    const key = Object.keys(LONELINESSES)[0]
    const v = lonelinessOf(key)!
    v.text = '污染'
    expect(lonelinessOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(lonelinessOf(bad)).toBeNull()
      expect(lonelinessLine(bad)).toBe('')
      expect(lonelinessLevel(bad)).toBe(0)
      expect(isLonely(bad)).toBe(false)
    }
  })

  it('lonelinessIds 与表键一致', () => {
    expect(lonelinessIds()).toEqual(Object.keys(LONELINESSES))
  })

  it('lonelinessLevel / isLonely 一致', () => {
    for (const key of Object.keys(LONELINESSES)) expect(lonelinessLevel(key)).toBe(lonelinessOf(key)!.level)
    const hit = Object.keys(LONELINESSES).find((k) => lonelinessLevel(k) >= 6)!
    expect(isLonely(hit)).toBe(true)
    expect(isLonely('nope')).toBe(false)
  })

  it('lonelinessLine 含文字', () => {
    const key = Object.keys(LONELINESSES)[0]
    expect(lonelinessLine(key)).toContain(lonelinessOf(key)!.text)
  })
})
