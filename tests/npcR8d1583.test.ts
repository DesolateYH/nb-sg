import { describe, it, expect } from 'vitest'
import { R8D1583, r8d1583Of, r8d1583Line, r8d1583Level, isR8D1583, r8d1583Ids } from '../shared/social/npcR8d1583'

describe('NPC 勤俭见', () => {
  it('每人都有勤俭见记录', () => {
    for (const key of Object.keys(R8D1583)) {
      const v = r8d1583Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1583Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1583)[0]
    const v = r8d1583Of(key)!
    v.text = '污染'
    expect(r8d1583Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1583Of(bad)).toBeNull()
      expect(r8d1583Line(bad)).toBe('')
      expect(r8d1583Level(bad)).toBe(0)
      expect(isR8D1583(bad)).toBe(false)
    }
  })

  it('r8d1583Ids 与表键一致', () => {
    expect(r8d1583Ids()).toEqual(Object.keys(R8D1583))
  })

  it('r8d1583Level / isR8D1583 一致', () => {
    for (const key of Object.keys(R8D1583)) expect(r8d1583Level(key)).toBe(r8d1583Of(key)!.level)
    const hit = Object.keys(R8D1583).find((k) => r8d1583Level(k) >= 3)!
    expect(isR8D1583(hit)).toBe(true)
    expect(isR8D1583('nope')).toBe(false)
  })

  it('r8d1583Line 含文字', () => {
    const key = Object.keys(R8D1583)[0]
    expect(r8d1583Line(key)).toContain(r8d1583Of(key)!.text)
  })
})
