import { describe, it, expect } from 'vitest'
import { R8D0583, r8d0583Of, r8d0583Line, r8d0583Level, isR8D0583, r8d0583Ids } from '../shared/social/npcR8d0583'

describe('NPC 勤俭神', () => {
  it('每人都有勤俭神记录', () => {
    for (const key of Object.keys(R8D0583)) {
      const v = r8d0583Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0583Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0583)[0]
    const v = r8d0583Of(key)!
    v.text = '污染'
    expect(r8d0583Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0583Of(bad)).toBeNull()
      expect(r8d0583Line(bad)).toBe('')
      expect(r8d0583Level(bad)).toBe(0)
      expect(isR8D0583(bad)).toBe(false)
    }
  })

  it('r8d0583Ids 与表键一致', () => {
    expect(r8d0583Ids()).toEqual(Object.keys(R8D0583))
  })

  it('r8d0583Level / isR8D0583 一致', () => {
    for (const key of Object.keys(R8D0583)) expect(r8d0583Level(key)).toBe(r8d0583Of(key)!.level)
    const hit = Object.keys(R8D0583).find((k) => r8d0583Level(k) >= 3)!
    expect(isR8D0583(hit)).toBe(true)
    expect(isR8D0583('nope')).toBe(false)
  })

  it('r8d0583Line 含文字', () => {
    const key = Object.keys(R8D0583)[0]
    expect(r8d0583Line(key)).toContain(r8d0583Of(key)!.text)
  })
})
