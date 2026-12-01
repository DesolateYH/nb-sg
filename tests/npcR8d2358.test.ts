import { describe, it, expect } from 'vitest'
import { R8D2358, r8d2358Of, r8d2358Line, r8d2358Level, isR8D2358, r8d2358Ids } from '../shared/social/npcR8d2358'

describe('NPC 善良魂', () => {
  it('每人都有善良魂记录', () => {
    for (const key of Object.keys(R8D2358)) {
      const v = r8d2358Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2358Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2358)[0]
    const v = r8d2358Of(key)!
    v.text = '污染'
    expect(r8d2358Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2358Of(bad)).toBeNull()
      expect(r8d2358Line(bad)).toBe('')
      expect(r8d2358Level(bad)).toBe(0)
      expect(isR8D2358(bad)).toBe(false)
    }
  })

  it('r8d2358Ids 与表键一致', () => {
    expect(r8d2358Ids()).toEqual(Object.keys(R8D2358))
  })

  it('r8d2358Level / isR8D2358 一致', () => {
    for (const key of Object.keys(R8D2358)) expect(r8d2358Level(key)).toBe(r8d2358Of(key)!.level)
    const hit = Object.keys(R8D2358).find((k) => r8d2358Level(k) >= 3)!
    expect(isR8D2358(hit)).toBe(true)
    expect(isR8D2358('nope')).toBe(false)
  })

  it('r8d2358Line 含文字', () => {
    const key = Object.keys(R8D2358)[0]
    expect(r8d2358Line(key)).toContain(r8d2358Of(key)!.text)
  })
})
