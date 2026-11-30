import { describe, it, expect } from 'vitest'
import { R8D1544, r8d1544Of, r8d1544Line, r8d1544Level, isR8D1544, r8d1544Ids } from '../shared/social/npcR8d1544'

describe('NPC 小心见', () => {
  it('每人都有小心见记录', () => {
    for (const key of Object.keys(R8D1544)) {
      const v = r8d1544Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1544Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1544)[0]
    const v = r8d1544Of(key)!
    v.text = '污染'
    expect(r8d1544Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1544Of(bad)).toBeNull()
      expect(r8d1544Line(bad)).toBe('')
      expect(r8d1544Level(bad)).toBe(0)
      expect(isR8D1544(bad)).toBe(false)
    }
  })

  it('r8d1544Ids 与表键一致', () => {
    expect(r8d1544Ids()).toEqual(Object.keys(R8D1544))
  })

  it('r8d1544Level / isR8D1544 一致', () => {
    for (const key of Object.keys(R8D1544)) expect(r8d1544Level(key)).toBe(r8d1544Of(key)!.level)
    const hit = Object.keys(R8D1544).find((k) => r8d1544Level(k) >= 4)!
    expect(isR8D1544(hit)).toBe(true)
    expect(isR8D1544('nope')).toBe(false)
  })

  it('r8d1544Line 含文字', () => {
    const key = Object.keys(R8D1544)[0]
    expect(r8d1544Line(key)).toContain(r8d1544Of(key)!.text)
  })
})
