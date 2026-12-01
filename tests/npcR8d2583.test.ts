import { describe, it, expect } from 'vitest'
import { R8D2583, r8d2583Of, r8d2583Line, r8d2583Level, isR8D2583, r8d2583Ids } from '../shared/social/npcR8d2583'

describe('NPC 勤俭锐', () => {
  it('每人都有勤俭锐记录', () => {
    for (const key of Object.keys(R8D2583)) {
      const v = r8d2583Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2583Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2583)[0]
    const v = r8d2583Of(key)!
    v.text = '污染'
    expect(r8d2583Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2583Of(bad)).toBeNull()
      expect(r8d2583Line(bad)).toBe('')
      expect(r8d2583Level(bad)).toBe(0)
      expect(isR8D2583(bad)).toBe(false)
    }
  })

  it('r8d2583Ids 与表键一致', () => {
    expect(r8d2583Ids()).toEqual(Object.keys(R8D2583))
  })

  it('r8d2583Level / isR8D2583 一致', () => {
    for (const key of Object.keys(R8D2583)) expect(r8d2583Level(key)).toBe(r8d2583Of(key)!.level)
    const hit = Object.keys(R8D2583).find((k) => r8d2583Level(k) >= 3)!
    expect(isR8D2583(hit)).toBe(true)
    expect(isR8D2583('nope')).toBe(false)
  })

  it('r8d2583Line 含文字', () => {
    const key = Object.keys(R8D2583)[0]
    expect(r8d2583Line(key)).toContain(r8d2583Of(key)!.text)
  })
})
