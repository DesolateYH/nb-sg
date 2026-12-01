import { describe, it, expect } from 'vitest'
import { R8D2544, r8d2544Of, r8d2544Line, r8d2544Level, isR8D2544, r8d2544Ids } from '../shared/social/npcR8d2544'

describe('NPC 小心锐', () => {
  it('每人都有小心锐记录', () => {
    for (const key of Object.keys(R8D2544)) {
      const v = r8d2544Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2544Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2544)[0]
    const v = r8d2544Of(key)!
    v.text = '污染'
    expect(r8d2544Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2544Of(bad)).toBeNull()
      expect(r8d2544Line(bad)).toBe('')
      expect(r8d2544Level(bad)).toBe(0)
      expect(isR8D2544(bad)).toBe(false)
    }
  })

  it('r8d2544Ids 与表键一致', () => {
    expect(r8d2544Ids()).toEqual(Object.keys(R8D2544))
  })

  it('r8d2544Level / isR8D2544 一致', () => {
    for (const key of Object.keys(R8D2544)) expect(r8d2544Level(key)).toBe(r8d2544Of(key)!.level)
    const hit = Object.keys(R8D2544).find((k) => r8d2544Level(k) >= 4)!
    expect(isR8D2544(hit)).toBe(true)
    expect(isR8D2544('nope')).toBe(false)
  })

  it('r8d2544Line 含文字', () => {
    const key = Object.keys(R8D2544)[0]
    expect(r8d2544Line(key)).toContain(r8d2544Of(key)!.text)
  })
})
