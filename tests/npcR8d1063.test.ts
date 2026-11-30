import { describe, it, expect } from 'vitest'
import { R8D1063, r8d1063Of, r8d1063Line, r8d1063Level, isR8D1063, r8d1063Ids } from '../shared/social/npcR8d1063'

describe('NPC 风趣志', () => {
  it('每人都有风趣志记录', () => {
    for (const key of Object.keys(R8D1063)) {
      const v = r8d1063Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1063Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1063)[0]
    const v = r8d1063Of(key)!
    v.text = '污染'
    expect(r8d1063Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1063Of(bad)).toBeNull()
      expect(r8d1063Line(bad)).toBe('')
      expect(r8d1063Level(bad)).toBe(0)
      expect(isR8D1063(bad)).toBe(false)
    }
  })

  it('r8d1063Ids 与表键一致', () => {
    expect(r8d1063Ids()).toEqual(Object.keys(R8D1063))
  })

  it('r8d1063Level / isR8D1063 一致', () => {
    for (const key of Object.keys(R8D1063)) expect(r8d1063Level(key)).toBe(r8d1063Of(key)!.level)
    const hit = Object.keys(R8D1063).find((k) => r8d1063Level(k) >= 3)!
    expect(isR8D1063(hit)).toBe(true)
    expect(isR8D1063('nope')).toBe(false)
  })

  it('r8d1063Line 含文字', () => {
    const key = Object.keys(R8D1063)[0]
    expect(r8d1063Line(key)).toContain(r8d1063Of(key)!.text)
  })
})
