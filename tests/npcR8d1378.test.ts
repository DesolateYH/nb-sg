import { describe, it, expect } from 'vitest'
import { R8D1378, r8d1378Of, r8d1378Line, r8d1378Level, isR8D1378, r8d1378Ids } from '../shared/social/npcR8d1378'

describe('NPC 真诚念', () => {
  it('每人都有真诚念记录', () => {
    for (const key of Object.keys(R8D1378)) {
      const v = r8d1378Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1378Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1378)[0]
    const v = r8d1378Of(key)!
    v.text = '污染'
    expect(r8d1378Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1378Of(bad)).toBeNull()
      expect(r8d1378Line(bad)).toBe('')
      expect(r8d1378Level(bad)).toBe(0)
      expect(isR8D1378(bad)).toBe(false)
    }
  })

  it('r8d1378Ids 与表键一致', () => {
    expect(r8d1378Ids()).toEqual(Object.keys(R8D1378))
  })

  it('r8d1378Level / isR8D1378 一致', () => {
    for (const key of Object.keys(R8D1378)) expect(r8d1378Level(key)).toBe(r8d1378Of(key)!.level)
    const hit = Object.keys(R8D1378).find((k) => r8d1378Level(k) >= 3)!
    expect(isR8D1378(hit)).toBe(true)
    expect(isR8D1378('nope')).toBe(false)
  })

  it('r8d1378Line 含文字', () => {
    const key = Object.keys(R8D1378)[0]
    expect(r8d1378Line(key)).toContain(r8d1378Of(key)!.text)
  })
})
