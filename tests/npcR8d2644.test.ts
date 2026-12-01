import { describe, it, expect } from 'vitest'
import { R8D2644, r8d2644Of, r8d2644Line, r8d2644Level, isR8D2644, r8d2644Ids } from '../shared/social/npcR8d2644'

describe('NPC 小心韧', () => {
  it('每人都有小心韧记录', () => {
    for (const key of Object.keys(R8D2644)) {
      const v = r8d2644Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2644Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2644)[0]
    const v = r8d2644Of(key)!
    v.text = '污染'
    expect(r8d2644Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2644Of(bad)).toBeNull()
      expect(r8d2644Line(bad)).toBe('')
      expect(r8d2644Level(bad)).toBe(0)
      expect(isR8D2644(bad)).toBe(false)
    }
  })

  it('r8d2644Ids 与表键一致', () => {
    expect(r8d2644Ids()).toEqual(Object.keys(R8D2644))
  })

  it('r8d2644Level / isR8D2644 一致', () => {
    for (const key of Object.keys(R8D2644)) expect(r8d2644Level(key)).toBe(r8d2644Of(key)!.level)
    const hit = Object.keys(R8D2644).find((k) => r8d2644Level(k) >= 4)!
    expect(isR8D2644(hit)).toBe(true)
    expect(isR8D2644('nope')).toBe(false)
  })

  it('r8d2644Line 含文字', () => {
    const key = Object.keys(R8D2644)[0]
    expect(r8d2644Line(key)).toContain(r8d2644Of(key)!.text)
  })
})
