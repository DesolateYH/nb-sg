import { describe, it, expect } from 'vitest'
import { R8D1553, r8d1553Of, r8d1553Line, r8d1553Level, isR8D1553, r8d1553Ids } from '../shared/social/npcR8d1553'

describe('NPC 刚直见', () => {
  it('每人都有刚直见记录', () => {
    for (const key of Object.keys(R8D1553)) {
      const v = r8d1553Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1553Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1553)[0]
    const v = r8d1553Of(key)!
    v.text = '污染'
    expect(r8d1553Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1553Of(bad)).toBeNull()
      expect(r8d1553Line(bad)).toBe('')
      expect(r8d1553Level(bad)).toBe(0)
      expect(isR8D1553(bad)).toBe(false)
    }
  })

  it('r8d1553Ids 与表键一致', () => {
    expect(r8d1553Ids()).toEqual(Object.keys(R8D1553))
  })

  it('r8d1553Level / isR8D1553 一致', () => {
    for (const key of Object.keys(R8D1553)) expect(r8d1553Level(key)).toBe(r8d1553Of(key)!.level)
    const hit = Object.keys(R8D1553).find((k) => r8d1553Level(k) >= 3)!
    expect(isR8D1553(hit)).toBe(true)
    expect(isR8D1553('nope')).toBe(false)
  })

  it('r8d1553Line 含文字', () => {
    const key = Object.keys(R8D1553)[0]
    expect(r8d1553Line(key)).toContain(r8d1553Of(key)!.text)
  })
})
