import { describe, it, expect } from 'vitest'
import { R8D0505, r8d0505Of, r8d0505Line, r8d0505Level, isR8D0505, r8d0505Ids } from '../shared/social/npcR8d0505'

describe('NPC 敏锐神', () => {
  it('每人都有敏锐神记录', () => {
    for (const key of Object.keys(R8D0505)) {
      const v = r8d0505Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0505Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0505)[0]
    const v = r8d0505Of(key)!
    v.text = '污染'
    expect(r8d0505Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0505Of(bad)).toBeNull()
      expect(r8d0505Line(bad)).toBe('')
      expect(r8d0505Level(bad)).toBe(0)
      expect(isR8D0505(bad)).toBe(false)
    }
  })

  it('r8d0505Ids 与表键一致', () => {
    expect(r8d0505Ids()).toEqual(Object.keys(R8D0505))
  })

  it('r8d0505Level / isR8D0505 一致', () => {
    for (const key of Object.keys(R8D0505)) expect(r8d0505Level(key)).toBe(r8d0505Of(key)!.level)
    const hit = Object.keys(R8D0505).find((k) => r8d0505Level(k) >= 5)!
    expect(isR8D0505(hit)).toBe(true)
    expect(isR8D0505('nope')).toBe(false)
  })

  it('r8d0505Line 含文字', () => {
    const key = Object.keys(R8D0505)[0]
    expect(r8d0505Line(key)).toContain(r8d0505Of(key)!.text)
  })
})
