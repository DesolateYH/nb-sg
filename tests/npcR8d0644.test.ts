import { describe, it, expect } from 'vitest'
import { R8D0644, r8d0644Of, r8d0644Line, r8d0644Level, isR8D0644, r8d0644Ids } from '../shared/social/npcR8d0644'

describe('NPC 小心韵', () => {
  it('每人都有小心韵记录', () => {
    for (const key of Object.keys(R8D0644)) {
      const v = r8d0644Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0644Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0644)[0]
    const v = r8d0644Of(key)!
    v.text = '污染'
    expect(r8d0644Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0644Of(bad)).toBeNull()
      expect(r8d0644Line(bad)).toBe('')
      expect(r8d0644Level(bad)).toBe(0)
      expect(isR8D0644(bad)).toBe(false)
    }
  })

  it('r8d0644Ids 与表键一致', () => {
    expect(r8d0644Ids()).toEqual(Object.keys(R8D0644))
  })

  it('r8d0644Level / isR8D0644 一致', () => {
    for (const key of Object.keys(R8D0644)) expect(r8d0644Level(key)).toBe(r8d0644Of(key)!.level)
    const hit = Object.keys(R8D0644).find((k) => r8d0644Level(k) >= 4)!
    expect(isR8D0644(hit)).toBe(true)
    expect(isR8D0644('nope')).toBe(false)
  })

  it('r8d0644Line 含文字', () => {
    const key = Object.keys(R8D0644)[0]
    expect(r8d0644Line(key)).toContain(r8d0644Of(key)!.text)
  })
})
