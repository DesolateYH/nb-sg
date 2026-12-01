import { describe, it, expect } from 'vitest'
import { R8D2353, r8d2353Of, r8d2353Line, r8d2353Level, isR8D2353, r8d2353Ids } from '../shared/social/npcR8d2353'

describe('NPC 刚直魂', () => {
  it('每人都有刚直魂记录', () => {
    for (const key of Object.keys(R8D2353)) {
      const v = r8d2353Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2353Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2353)[0]
    const v = r8d2353Of(key)!
    v.text = '污染'
    expect(r8d2353Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2353Of(bad)).toBeNull()
      expect(r8d2353Line(bad)).toBe('')
      expect(r8d2353Level(bad)).toBe(0)
      expect(isR8D2353(bad)).toBe(false)
    }
  })

  it('r8d2353Ids 与表键一致', () => {
    expect(r8d2353Ids()).toEqual(Object.keys(R8D2353))
  })

  it('r8d2353Level / isR8D2353 一致', () => {
    for (const key of Object.keys(R8D2353)) expect(r8d2353Level(key)).toBe(r8d2353Of(key)!.level)
    const hit = Object.keys(R8D2353).find((k) => r8d2353Level(k) >= 3)!
    expect(isR8D2353(hit)).toBe(true)
    expect(isR8D2353('nope')).toBe(false)
  })

  it('r8d2353Line 含文字', () => {
    const key = Object.keys(R8D2353)[0]
    expect(r8d2353Line(key)).toContain(r8d2353Of(key)!.text)
  })
})
