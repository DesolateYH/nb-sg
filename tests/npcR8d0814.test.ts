import { describe, it, expect } from 'vitest'
import { R8D0814, r8d0814Of, r8d0814Line, r8d0814Level, isR8D0814, r8d0814Ids } from '../shared/social/npcR8d0814'

describe('NPC 决绝胆', () => {
  it('每人都有决绝胆记录', () => {
    for (const key of Object.keys(R8D0814)) {
      const v = r8d0814Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0814Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0814)[0]
    const v = r8d0814Of(key)!
    v.text = '污染'
    expect(r8d0814Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0814Of(bad)).toBeNull()
      expect(r8d0814Line(bad)).toBe('')
      expect(r8d0814Level(bad)).toBe(0)
      expect(isR8D0814(bad)).toBe(false)
    }
  })

  it('r8d0814Ids 与表键一致', () => {
    expect(r8d0814Ids()).toEqual(Object.keys(R8D0814))
  })

  it('r8d0814Level / isR8D0814 一致', () => {
    for (const key of Object.keys(R8D0814)) expect(r8d0814Level(key)).toBe(r8d0814Of(key)!.level)
    const hit = Object.keys(R8D0814).find((k) => r8d0814Level(k) >= 4)!
    expect(isR8D0814(hit)).toBe(true)
    expect(isR8D0814('nope')).toBe(false)
  })

  it('r8d0814Line 含文字', () => {
    const key = Object.keys(R8D0814)[0]
    expect(r8d0814Line(key)).toContain(r8d0814Of(key)!.text)
  })
})
