import { describe, it, expect } from 'vitest'
import { R8D1758, r8d1758Of, r8d1758Line, r8d1758Level, isR8D1758, r8d1758Ids } from '../shared/social/npcR8d1758'

describe('NPC 善良品', () => {
  it('每人都有善良品记录', () => {
    for (const key of Object.keys(R8D1758)) {
      const v = r8d1758Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1758Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1758)[0]
    const v = r8d1758Of(key)!
    v.text = '污染'
    expect(r8d1758Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1758Of(bad)).toBeNull()
      expect(r8d1758Line(bad)).toBe('')
      expect(r8d1758Level(bad)).toBe(0)
      expect(isR8D1758(bad)).toBe(false)
    }
  })

  it('r8d1758Ids 与表键一致', () => {
    expect(r8d1758Ids()).toEqual(Object.keys(R8D1758))
  })

  it('r8d1758Level / isR8D1758 一致', () => {
    for (const key of Object.keys(R8D1758)) expect(r8d1758Level(key)).toBe(r8d1758Of(key)!.level)
    const hit = Object.keys(R8D1758).find((k) => r8d1758Level(k) >= 3)!
    expect(isR8D1758(hit)).toBe(true)
    expect(isR8D1758('nope')).toBe(false)
  })

  it('r8d1758Line 含文字', () => {
    const key = Object.keys(R8D1758)[0]
    expect(r8d1758Line(key)).toContain(r8d1758Of(key)!.text)
  })
})
