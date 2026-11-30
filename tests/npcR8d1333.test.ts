import { describe, it, expect } from 'vitest'
import { R8D1333, r8d1333Of, r8d1333Line, r8d1333Level, isR8D1333, r8d1333Ids } from '../shared/social/npcR8d1333'

describe('NPC 开朗念', () => {
  it('每人都有开朗念记录', () => {
    for (const key of Object.keys(R8D1333)) {
      const v = r8d1333Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1333Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1333)[0]
    const v = r8d1333Of(key)!
    v.text = '污染'
    expect(r8d1333Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1333Of(bad)).toBeNull()
      expect(r8d1333Line(bad)).toBe('')
      expect(r8d1333Level(bad)).toBe(0)
      expect(isR8D1333(bad)).toBe(false)
    }
  })

  it('r8d1333Ids 与表键一致', () => {
    expect(r8d1333Ids()).toEqual(Object.keys(R8D1333))
  })

  it('r8d1333Level / isR8D1333 一致', () => {
    for (const key of Object.keys(R8D1333)) expect(r8d1333Level(key)).toBe(r8d1333Of(key)!.level)
    const hit = Object.keys(R8D1333).find((k) => r8d1333Level(k) >= 3)!
    expect(isR8D1333(hit)).toBe(true)
    expect(isR8D1333('nope')).toBe(false)
  })

  it('r8d1333Line 含文字', () => {
    const key = Object.keys(R8D1333)[0]
    expect(r8d1333Line(key)).toContain(r8d1333Of(key)!.text)
  })
})
