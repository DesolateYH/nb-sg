import { describe, it, expect } from 'vitest'
import { R8D2364, r8d2364Of, r8d2364Line, r8d2364Level, isR8D2364, r8d2364Ids } from '../shared/social/npcR8d2364'

describe('NPC 滑稽魂', () => {
  it('每人都有滑稽魂记录', () => {
    for (const key of Object.keys(R8D2364)) {
      const v = r8d2364Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2364Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2364)[0]
    const v = r8d2364Of(key)!
    v.text = '污染'
    expect(r8d2364Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2364Of(bad)).toBeNull()
      expect(r8d2364Line(bad)).toBe('')
      expect(r8d2364Level(bad)).toBe(0)
      expect(isR8D2364(bad)).toBe(false)
    }
  })

  it('r8d2364Ids 与表键一致', () => {
    expect(r8d2364Ids()).toEqual(Object.keys(R8D2364))
  })

  it('r8d2364Level / isR8D2364 一致', () => {
    for (const key of Object.keys(R8D2364)) expect(r8d2364Level(key)).toBe(r8d2364Of(key)!.level)
    const hit = Object.keys(R8D2364).find((k) => r8d2364Level(k) >= 4)!
    expect(isR8D2364(hit)).toBe(true)
    expect(isR8D2364('nope')).toBe(false)
  })

  it('r8d2364Line 含文字', () => {
    const key = Object.keys(R8D2364)[0]
    expect(r8d2364Line(key)).toContain(r8d2364Of(key)!.text)
  })
})
