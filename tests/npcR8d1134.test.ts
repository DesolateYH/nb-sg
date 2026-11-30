import { describe, it, expect } from 'vitest'
import { R8D1134, r8d1134Of, r8d1134Line, r8d1134Level, isR8D1134, r8d1134Ids } from '../shared/social/npcR8d1134'

describe('NPC 乐观情', () => {
  it('每人都有乐观情记录', () => {
    for (const key of Object.keys(R8D1134)) {
      const v = r8d1134Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1134Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1134)[0]
    const v = r8d1134Of(key)!
    v.text = '污染'
    expect(r8d1134Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1134Of(bad)).toBeNull()
      expect(r8d1134Line(bad)).toBe('')
      expect(r8d1134Level(bad)).toBe(0)
      expect(isR8D1134(bad)).toBe(false)
    }
  })

  it('r8d1134Ids 与表键一致', () => {
    expect(r8d1134Ids()).toEqual(Object.keys(R8D1134))
  })

  it('r8d1134Level / isR8D1134 一致', () => {
    for (const key of Object.keys(R8D1134)) expect(r8d1134Level(key)).toBe(r8d1134Of(key)!.level)
    const hit = Object.keys(R8D1134).find((k) => r8d1134Level(k) >= 4)!
    expect(isR8D1134(hit)).toBe(true)
    expect(isR8D1134('nope')).toBe(false)
  })

  it('r8d1134Line 含文字', () => {
    const key = Object.keys(R8D1134)[0]
    expect(r8d1134Line(key)).toContain(r8d1134Of(key)!.text)
  })
})
