import { describe, it, expect } from 'vitest'
import { R8D0627, r8d0627Of, r8d0627Line, r8d0627Level, isR8D0627, r8d0627Ids } from '../shared/social/npcR8d0627'

describe('NPC 稳重韵', () => {
  it('每人都有稳重韵记录', () => {
    for (const key of Object.keys(R8D0627)) {
      const v = r8d0627Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0627Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0627)[0]
    const v = r8d0627Of(key)!
    v.text = '污染'
    expect(r8d0627Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0627Of(bad)).toBeNull()
      expect(r8d0627Line(bad)).toBe('')
      expect(r8d0627Level(bad)).toBe(0)
      expect(isR8D0627(bad)).toBe(false)
    }
  })

  it('r8d0627Ids 与表键一致', () => {
    expect(r8d0627Ids()).toEqual(Object.keys(R8D0627))
  })

  it('r8d0627Level / isR8D0627 一致', () => {
    for (const key of Object.keys(R8D0627)) expect(r8d0627Level(key)).toBe(r8d0627Of(key)!.level)
    const hit = Object.keys(R8D0627).find((k) => r8d0627Level(k) >= 2)!
    expect(isR8D0627(hit)).toBe(true)
    expect(isR8D0627('nope')).toBe(false)
  })

  it('r8d0627Line 含文字', () => {
    const key = Object.keys(R8D0627)[0]
    expect(r8d0627Line(key)).toContain(r8d0627Of(key)!.text)
  })
})
