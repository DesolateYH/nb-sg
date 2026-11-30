import { describe, it, expect } from 'vitest'
import { R8D1358, r8d1358Of, r8d1358Line, r8d1358Level, isR8D1358, r8d1358Ids } from '../shared/social/npcR8d1358'

describe('NPC 善良念', () => {
  it('每人都有善良念记录', () => {
    for (const key of Object.keys(R8D1358)) {
      const v = r8d1358Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1358Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1358)[0]
    const v = r8d1358Of(key)!
    v.text = '污染'
    expect(r8d1358Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1358Of(bad)).toBeNull()
      expect(r8d1358Line(bad)).toBe('')
      expect(r8d1358Level(bad)).toBe(0)
      expect(isR8D1358(bad)).toBe(false)
    }
  })

  it('r8d1358Ids 与表键一致', () => {
    expect(r8d1358Ids()).toEqual(Object.keys(R8D1358))
  })

  it('r8d1358Level / isR8D1358 一致', () => {
    for (const key of Object.keys(R8D1358)) expect(r8d1358Level(key)).toBe(r8d1358Of(key)!.level)
    const hit = Object.keys(R8D1358).find((k) => r8d1358Level(k) >= 3)!
    expect(isR8D1358(hit)).toBe(true)
    expect(isR8D1358('nope')).toBe(false)
  })

  it('r8d1358Line 含文字', () => {
    const key = Object.keys(R8D1358)[0]
    expect(r8d1358Line(key)).toContain(r8d1358Of(key)!.text)
  })
})
