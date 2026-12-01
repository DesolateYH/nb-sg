import { describe, it, expect } from 'vitest'
import { R8D2236, r8d2236Of, r8d2236Line, r8d2236Level, isR8D2236, r8d2236Ids } from '../shared/social/npcR8d2236'

describe('NPC 大度态', () => {
  it('每人都有大度态记录', () => {
    for (const key of Object.keys(R8D2236)) {
      const v = r8d2236Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2236Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2236)[0]
    const v = r8d2236Of(key)!
    v.text = '污染'
    expect(r8d2236Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2236Of(bad)).toBeNull()
      expect(r8d2236Line(bad)).toBe('')
      expect(r8d2236Level(bad)).toBe(0)
      expect(isR8D2236(bad)).toBe(false)
    }
  })

  it('r8d2236Ids 与表键一致', () => {
    expect(r8d2236Ids()).toEqual(Object.keys(R8D2236))
  })

  it('r8d2236Level / isR8D2236 一致', () => {
    for (const key of Object.keys(R8D2236)) expect(r8d2236Level(key)).toBe(r8d2236Of(key)!.level)
    const hit = Object.keys(R8D2236).find((k) => r8d2236Level(k) >= 1)!
    expect(isR8D2236(hit)).toBe(true)
    expect(isR8D2236('nope')).toBe(false)
  })

  it('r8d2236Line 含文字', () => {
    const key = Object.keys(R8D2236)[0]
    expect(r8d2236Line(key)).toContain(r8d2236Of(key)!.text)
  })
})
