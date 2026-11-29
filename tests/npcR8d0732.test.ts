import { describe, it, expect } from 'vitest'
import { R8D0732, r8d0732Of, r8d0732Line, r8d0732Level, isR8D0732, r8d0732Ids } from '../shared/social/npcR8d0732'

describe('NPC 热情骨', () => {
  it('每人都有热情骨记录', () => {
    for (const key of Object.keys(R8D0732)) {
      const v = r8d0732Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0732Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0732)[0]
    const v = r8d0732Of(key)!
    v.text = '污染'
    expect(r8d0732Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0732Of(bad)).toBeNull()
      expect(r8d0732Line(bad)).toBe('')
      expect(r8d0732Level(bad)).toBe(0)
      expect(isR8D0732(bad)).toBe(false)
    }
  })

  it('r8d0732Ids 与表键一致', () => {
    expect(r8d0732Ids()).toEqual(Object.keys(R8D0732))
  })

  it('r8d0732Level / isR8D0732 一致', () => {
    for (const key of Object.keys(R8D0732)) expect(r8d0732Level(key)).toBe(r8d0732Of(key)!.level)
    const hit = Object.keys(R8D0732).find((k) => r8d0732Level(k) >= 2)!
    expect(isR8D0732(hit)).toBe(true)
    expect(isR8D0732('nope')).toBe(false)
  })

  it('r8d0732Line 含文字', () => {
    const key = Object.keys(R8D0732)[0]
    expect(r8d0732Line(key)).toContain(r8d0732Of(key)!.text)
  })
})
