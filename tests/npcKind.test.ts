import { describe, it, expect } from 'vitest'
import { KINDS, kindOf, kindLine, kindLevel, isKind, kindIds } from '../shared/social/npcKind'

describe('NPC 善良', () => {
  it('每人都有善良记录', () => {
    for (const key of Object.keys(KINDS)) {
      const v = kindOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('kindOf 返回副本，未知给 null', () => {
    const key = Object.keys(KINDS)[0]
    const v = kindOf(key)!
    v.text = '污染'
    expect(kindOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(kindOf(bad)).toBeNull()
      expect(kindLine(bad)).toBe('')
      expect(kindLevel(bad)).toBe(0)
      expect(isKind(bad)).toBe(false)
    }
  })

  it('kindIds 与表键一致', () => {
    expect(kindIds()).toEqual(Object.keys(KINDS))
  })

  it('kindLevel / isKind 一致', () => {
    for (const key of Object.keys(KINDS)) expect(kindLevel(key)).toBe(kindOf(key)!.level)
    const hit = Object.keys(KINDS).find((k) => kindLevel(k) >= 7)!
    expect(isKind(hit)).toBe(true)
    expect(isKind('nope')).toBe(false)
  })

  it('kindLine 含文字', () => {
    const key = Object.keys(KINDS)[0]
    expect(kindLine(key)).toContain(kindOf(key)!.text)
  })
})
