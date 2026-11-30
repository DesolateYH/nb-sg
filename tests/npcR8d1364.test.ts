import { describe, it, expect } from 'vitest'
import { R8D1364, r8d1364Of, r8d1364Line, r8d1364Level, isR8D1364, r8d1364Ids } from '../shared/social/npcR8d1364'

describe('NPC 滑稽念', () => {
  it('每人都有滑稽念记录', () => {
    for (const key of Object.keys(R8D1364)) {
      const v = r8d1364Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1364Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1364)[0]
    const v = r8d1364Of(key)!
    v.text = '污染'
    expect(r8d1364Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1364Of(bad)).toBeNull()
      expect(r8d1364Line(bad)).toBe('')
      expect(r8d1364Level(bad)).toBe(0)
      expect(isR8D1364(bad)).toBe(false)
    }
  })

  it('r8d1364Ids 与表键一致', () => {
    expect(r8d1364Ids()).toEqual(Object.keys(R8D1364))
  })

  it('r8d1364Level / isR8D1364 一致', () => {
    for (const key of Object.keys(R8D1364)) expect(r8d1364Level(key)).toBe(r8d1364Of(key)!.level)
    const hit = Object.keys(R8D1364).find((k) => r8d1364Level(k) >= 4)!
    expect(isR8D1364(hit)).toBe(true)
    expect(isR8D1364('nope')).toBe(false)
  })

  it('r8d1364Line 含文字', () => {
    const key = Object.keys(R8D1364)[0]
    expect(r8d1364Line(key)).toContain(r8d1364Of(key)!.text)
  })
})
