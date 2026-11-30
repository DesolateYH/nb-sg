import { describe, it, expect } from 'vitest'
import { R8D1564, r8d1564Of, r8d1564Line, r8d1564Level, isR8D1564, r8d1564Ids } from '../shared/social/npcR8d1564'

describe('NPC 滑稽见', () => {
  it('每人都有滑稽见记录', () => {
    for (const key of Object.keys(R8D1564)) {
      const v = r8d1564Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1564Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1564)[0]
    const v = r8d1564Of(key)!
    v.text = '污染'
    expect(r8d1564Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1564Of(bad)).toBeNull()
      expect(r8d1564Line(bad)).toBe('')
      expect(r8d1564Level(bad)).toBe(0)
      expect(isR8D1564(bad)).toBe(false)
    }
  })

  it('r8d1564Ids 与表键一致', () => {
    expect(r8d1564Ids()).toEqual(Object.keys(R8D1564))
  })

  it('r8d1564Level / isR8D1564 一致', () => {
    for (const key of Object.keys(R8D1564)) expect(r8d1564Level(key)).toBe(r8d1564Of(key)!.level)
    const hit = Object.keys(R8D1564).find((k) => r8d1564Level(k) >= 4)!
    expect(isR8D1564(hit)).toBe(true)
    expect(isR8D1564('nope')).toBe(false)
  })

  it('r8d1564Line 含文字', () => {
    const key = Object.keys(R8D1564)[0]
    expect(r8d1564Line(key)).toContain(r8d1564Of(key)!.text)
  })
})
