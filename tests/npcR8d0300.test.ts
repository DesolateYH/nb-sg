import { describe, it, expect } from 'vitest'
import { R8D0300, r8d0300Of, r8d0300Line, r8d0300Level, isR8D0300, r8d0300Ids } from '../shared/social/npcR8d0300'

describe('NPC 灵巧性', () => {
  it('每人都有灵巧性记录', () => {
    for (const key of Object.keys(R8D0300)) {
      const v = r8d0300Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0300Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0300)[0]
    const v = r8d0300Of(key)!
    v.text = '污染'
    expect(r8d0300Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0300Of(bad)).toBeNull()
      expect(r8d0300Line(bad)).toBe('')
      expect(r8d0300Level(bad)).toBe(0)
      expect(isR8D0300(bad)).toBe(false)
    }
  })

  it('r8d0300Ids 与表键一致', () => {
    expect(r8d0300Ids()).toEqual(Object.keys(R8D0300))
  })

  it('r8d0300Level / isR8D0300 一致', () => {
    for (const key of Object.keys(R8D0300)) expect(r8d0300Level(key)).toBe(r8d0300Of(key)!.level)
    const hit = Object.keys(R8D0300).find((k) => r8d0300Level(k) >= 5)!
    expect(isR8D0300(hit)).toBe(true)
    expect(isR8D0300('nope')).toBe(false)
  })

  it('r8d0300Line 含文字', () => {
    const key = Object.keys(R8D0300)[0]
    expect(r8d0300Line(key)).toContain(r8d0300Of(key)!.text)
  })
})
