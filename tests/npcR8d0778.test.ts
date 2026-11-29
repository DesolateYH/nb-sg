import { describe, it, expect } from 'vitest'
import { R8D0778, r8d0778Of, r8d0778Line, r8d0778Level, isR8D0778, r8d0778Ids } from '../shared/social/npcR8d0778'

describe('NPC 真诚骨', () => {
  it('每人都有真诚骨记录', () => {
    for (const key of Object.keys(R8D0778)) {
      const v = r8d0778Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0778Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0778)[0]
    const v = r8d0778Of(key)!
    v.text = '污染'
    expect(r8d0778Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0778Of(bad)).toBeNull()
      expect(r8d0778Line(bad)).toBe('')
      expect(r8d0778Level(bad)).toBe(0)
      expect(isR8D0778(bad)).toBe(false)
    }
  })

  it('r8d0778Ids 与表键一致', () => {
    expect(r8d0778Ids()).toEqual(Object.keys(R8D0778))
  })

  it('r8d0778Level / isR8D0778 一致', () => {
    for (const key of Object.keys(R8D0778)) expect(r8d0778Level(key)).toBe(r8d0778Of(key)!.level)
    const hit = Object.keys(R8D0778).find((k) => r8d0778Level(k) >= 3)!
    expect(isR8D0778(hit)).toBe(true)
    expect(isR8D0778('nope')).toBe(false)
  })

  it('r8d0778Line 含文字', () => {
    const key = Object.keys(R8D0778)[0]
    expect(r8d0778Line(key)).toContain(r8d0778Of(key)!.text)
  })
})
