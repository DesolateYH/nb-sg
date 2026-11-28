import { describe, it, expect } from 'vitest'
import { R8D0353, r8d0353Of, r8d0353Line, r8d0353Level, isR8D0353, r8d0353Ids } from '../shared/social/npcR8d0353'

describe('NPC 刚直心', () => {
  it('每人都有刚直心记录', () => {
    for (const key of Object.keys(R8D0353)) {
      const v = r8d0353Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0353Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0353)[0]
    const v = r8d0353Of(key)!
    v.text = '污染'
    expect(r8d0353Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0353Of(bad)).toBeNull()
      expect(r8d0353Line(bad)).toBe('')
      expect(r8d0353Level(bad)).toBe(0)
      expect(isR8D0353(bad)).toBe(false)
    }
  })

  it('r8d0353Ids 与表键一致', () => {
    expect(r8d0353Ids()).toEqual(Object.keys(R8D0353))
  })

  it('r8d0353Level / isR8D0353 一致', () => {
    for (const key of Object.keys(R8D0353)) expect(r8d0353Level(key)).toBe(r8d0353Of(key)!.level)
    const hit = Object.keys(R8D0353).find((k) => r8d0353Level(k) >= 3)!
    expect(isR8D0353(hit)).toBe(true)
    expect(isR8D0353('nope')).toBe(false)
  })

  it('r8d0353Line 含文字', () => {
    const key = Object.keys(R8D0353)[0]
    expect(r8d0353Line(key)).toContain(r8d0353Of(key)!.text)
  })
})
