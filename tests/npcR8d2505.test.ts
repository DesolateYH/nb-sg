import { describe, it, expect } from 'vitest'
import { R8D2505, r8d2505Of, r8d2505Line, r8d2505Level, isR8D2505, r8d2505Ids } from '../shared/social/npcR8d2505'

describe('NPC 敏锐锐', () => {
  it('每人都有敏锐锐记录', () => {
    for (const key of Object.keys(R8D2505)) {
      const v = r8d2505Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2505Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2505)[0]
    const v = r8d2505Of(key)!
    v.text = '污染'
    expect(r8d2505Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2505Of(bad)).toBeNull()
      expect(r8d2505Line(bad)).toBe('')
      expect(r8d2505Level(bad)).toBe(0)
      expect(isR8D2505(bad)).toBe(false)
    }
  })

  it('r8d2505Ids 与表键一致', () => {
    expect(r8d2505Ids()).toEqual(Object.keys(R8D2505))
  })

  it('r8d2505Level / isR8D2505 一致', () => {
    for (const key of Object.keys(R8D2505)) expect(r8d2505Level(key)).toBe(r8d2505Of(key)!.level)
    const hit = Object.keys(R8D2505).find((k) => r8d2505Level(k) >= 5)!
    expect(isR8D2505(hit)).toBe(true)
    expect(isR8D2505('nope')).toBe(false)
  })

  it('r8d2505Line 含文字', () => {
    const key = Object.keys(R8D2505)[0]
    expect(r8d2505Line(key)).toContain(r8d2505Of(key)!.text)
  })
})
