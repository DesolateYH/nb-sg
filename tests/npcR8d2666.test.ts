import { describe, it, expect } from 'vitest'
import { R8D2666, r8d2666Of, r8d2666Line, r8d2666Level, isR8D2666, r8d2666Ids } from '../shared/social/npcR8d2666'

describe('NPC 自强韧', () => {
  it('每人都有自强韧记录', () => {
    for (const key of Object.keys(R8D2666)) {
      const v = r8d2666Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2666Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2666)[0]
    const v = r8d2666Of(key)!
    v.text = '污染'
    expect(r8d2666Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2666Of(bad)).toBeNull()
      expect(r8d2666Line(bad)).toBe('')
      expect(r8d2666Level(bad)).toBe(0)
      expect(isR8D2666(bad)).toBe(false)
    }
  })

  it('r8d2666Ids 与表键一致', () => {
    expect(r8d2666Ids()).toEqual(Object.keys(R8D2666))
  })

  it('r8d2666Level / isR8D2666 一致', () => {
    for (const key of Object.keys(R8D2666)) expect(r8d2666Level(key)).toBe(r8d2666Of(key)!.level)
    const hit = Object.keys(R8D2666).find((k) => r8d2666Level(k) >= 1)!
    expect(isR8D2666(hit)).toBe(true)
    expect(isR8D2666('nope')).toBe(false)
  })

  it('r8d2666Line 含文字', () => {
    const key = Object.keys(R8D2666)[0]
    expect(r8d2666Line(key)).toContain(r8d2666Of(key)!.text)
  })
})
