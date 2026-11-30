import { describe, it, expect } from 'vitest'
import { R8D1505, r8d1505Of, r8d1505Line, r8d1505Level, isR8D1505, r8d1505Ids } from '../shared/social/npcR8d1505'

describe('NPC 敏锐见', () => {
  it('每人都有敏锐见记录', () => {
    for (const key of Object.keys(R8D1505)) {
      const v = r8d1505Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1505Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1505)[0]
    const v = r8d1505Of(key)!
    v.text = '污染'
    expect(r8d1505Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1505Of(bad)).toBeNull()
      expect(r8d1505Line(bad)).toBe('')
      expect(r8d1505Level(bad)).toBe(0)
      expect(isR8D1505(bad)).toBe(false)
    }
  })

  it('r8d1505Ids 与表键一致', () => {
    expect(r8d1505Ids()).toEqual(Object.keys(R8D1505))
  })

  it('r8d1505Level / isR8D1505 一致', () => {
    for (const key of Object.keys(R8D1505)) expect(r8d1505Level(key)).toBe(r8d1505Of(key)!.level)
    const hit = Object.keys(R8D1505).find((k) => r8d1505Level(k) >= 5)!
    expect(isR8D1505(hit)).toBe(true)
    expect(isR8D1505('nope')).toBe(false)
  })

  it('r8d1505Line 含文字', () => {
    const key = Object.keys(R8D1505)[0]
    expect(r8d1505Line(key)).toContain(r8d1505Of(key)!.text)
  })
})
