import { describe, it, expect } from 'vitest'
import { R8D1785, r8d1785Of, r8d1785Line, r8d1785Level, isR8D1785, r8d1785Ids } from '../shared/social/npcR8d1785'

describe('NPC 节俭品', () => {
  it('每人都有节俭品记录', () => {
    for (const key of Object.keys(R8D1785)) {
      const v = r8d1785Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1785Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1785)[0]
    const v = r8d1785Of(key)!
    v.text = '污染'
    expect(r8d1785Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1785Of(bad)).toBeNull()
      expect(r8d1785Line(bad)).toBe('')
      expect(r8d1785Level(bad)).toBe(0)
      expect(isR8D1785(bad)).toBe(false)
    }
  })

  it('r8d1785Ids 与表键一致', () => {
    expect(r8d1785Ids()).toEqual(Object.keys(R8D1785))
  })

  it('r8d1785Level / isR8D1785 一致', () => {
    for (const key of Object.keys(R8D1785)) expect(r8d1785Level(key)).toBe(r8d1785Of(key)!.level)
    const hit = Object.keys(R8D1785).find((k) => r8d1785Level(k) >= 5)!
    expect(isR8D1785(hit)).toBe(true)
    expect(isR8D1785('nope')).toBe(false)
  })

  it('r8d1785Line 含文字', () => {
    const key = Object.keys(R8D1785)[0]
    expect(r8d1785Line(key)).toContain(r8d1785Of(key)!.text)
  })
})
