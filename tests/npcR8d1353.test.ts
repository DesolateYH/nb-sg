import { describe, it, expect } from 'vitest'
import { R8D1353, r8d1353Of, r8d1353Line, r8d1353Level, isR8D1353, r8d1353Ids } from '../shared/social/npcR8d1353'

describe('NPC 刚直念', () => {
  it('每人都有刚直念记录', () => {
    for (const key of Object.keys(R8D1353)) {
      const v = r8d1353Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1353Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1353)[0]
    const v = r8d1353Of(key)!
    v.text = '污染'
    expect(r8d1353Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1353Of(bad)).toBeNull()
      expect(r8d1353Line(bad)).toBe('')
      expect(r8d1353Level(bad)).toBe(0)
      expect(isR8D1353(bad)).toBe(false)
    }
  })

  it('r8d1353Ids 与表键一致', () => {
    expect(r8d1353Ids()).toEqual(Object.keys(R8D1353))
  })

  it('r8d1353Level / isR8D1353 一致', () => {
    for (const key of Object.keys(R8D1353)) expect(r8d1353Level(key)).toBe(r8d1353Of(key)!.level)
    const hit = Object.keys(R8D1353).find((k) => r8d1353Level(k) >= 3)!
    expect(isR8D1353(hit)).toBe(true)
    expect(isR8D1353('nope')).toBe(false)
  })

  it('r8d1353Line 含文字', () => {
    const key = Object.keys(R8D1353)[0]
    expect(r8d1353Line(key)).toContain(r8d1353Of(key)!.text)
  })
})
