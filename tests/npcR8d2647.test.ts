import { describe, it, expect } from 'vitest'
import { R8D2647, r8d2647Of, r8d2647Line, r8d2647Level, isR8D2647, r8d2647Ids } from '../shared/social/npcR8d2647'

describe('NPC 精明韧', () => {
  it('每人都有精明韧记录', () => {
    for (const key of Object.keys(R8D2647)) {
      const v = r8d2647Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2647Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2647)[0]
    const v = r8d2647Of(key)!
    v.text = '污染'
    expect(r8d2647Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2647Of(bad)).toBeNull()
      expect(r8d2647Line(bad)).toBe('')
      expect(r8d2647Level(bad)).toBe(0)
      expect(isR8D2647(bad)).toBe(false)
    }
  })

  it('r8d2647Ids 与表键一致', () => {
    expect(r8d2647Ids()).toEqual(Object.keys(R8D2647))
  })

  it('r8d2647Level / isR8D2647 一致', () => {
    for (const key of Object.keys(R8D2647)) expect(r8d2647Level(key)).toBe(r8d2647Of(key)!.level)
    const hit = Object.keys(R8D2647).find((k) => r8d2647Level(k) >= 2)!
    expect(isR8D2647(hit)).toBe(true)
    expect(isR8D2647('nope')).toBe(false)
  })

  it('r8d2647Line 含文字', () => {
    const key = Object.keys(R8D2647)[0]
    expect(r8d2647Line(key)).toContain(r8d2647Of(key)!.text)
  })
})
