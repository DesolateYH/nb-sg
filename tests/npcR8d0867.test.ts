import { describe, it, expect } from 'vitest'
import { R8D0867, r8d0867Of, r8d0867Line, r8d0867Level, isR8D0867, r8d0867Ids } from '../shared/social/npcR8d0867'

describe('NPC 自立胆', () => {
  it('每人都有自立胆记录', () => {
    for (const key of Object.keys(R8D0867)) {
      const v = r8d0867Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0867Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0867)[0]
    const v = r8d0867Of(key)!
    v.text = '污染'
    expect(r8d0867Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0867Of(bad)).toBeNull()
      expect(r8d0867Line(bad)).toBe('')
      expect(r8d0867Level(bad)).toBe(0)
      expect(isR8D0867(bad)).toBe(false)
    }
  })

  it('r8d0867Ids 与表键一致', () => {
    expect(r8d0867Ids()).toEqual(Object.keys(R8D0867))
  })

  it('r8d0867Level / isR8D0867 一致', () => {
    for (const key of Object.keys(R8D0867)) expect(r8d0867Level(key)).toBe(r8d0867Of(key)!.level)
    const hit = Object.keys(R8D0867).find((k) => r8d0867Level(k) >= 2)!
    expect(isR8D0867(hit)).toBe(true)
    expect(isR8D0867('nope')).toBe(false)
  })

  it('r8d0867Line 含文字', () => {
    const key = Object.keys(R8D0867)[0]
    expect(r8d0867Line(key)).toContain(r8d0867Of(key)!.text)
  })
})
