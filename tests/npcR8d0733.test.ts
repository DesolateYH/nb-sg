import { describe, it, expect } from 'vitest'
import { R8D0733, r8d0733Of, r8d0733Line, r8d0733Level, isR8D0733, r8d0733Ids } from '../shared/social/npcR8d0733'

describe('NPC 开朗骨', () => {
  it('每人都有开朗骨记录', () => {
    for (const key of Object.keys(R8D0733)) {
      const v = r8d0733Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0733Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0733)[0]
    const v = r8d0733Of(key)!
    v.text = '污染'
    expect(r8d0733Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0733Of(bad)).toBeNull()
      expect(r8d0733Line(bad)).toBe('')
      expect(r8d0733Level(bad)).toBe(0)
      expect(isR8D0733(bad)).toBe(false)
    }
  })

  it('r8d0733Ids 与表键一致', () => {
    expect(r8d0733Ids()).toEqual(Object.keys(R8D0733))
  })

  it('r8d0733Level / isR8D0733 一致', () => {
    for (const key of Object.keys(R8D0733)) expect(r8d0733Level(key)).toBe(r8d0733Of(key)!.level)
    const hit = Object.keys(R8D0733).find((k) => r8d0733Level(k) >= 3)!
    expect(isR8D0733(hit)).toBe(true)
    expect(isR8D0733('nope')).toBe(false)
  })

  it('r8d0733Line 含文字', () => {
    const key = Object.keys(R8D0733)[0]
    expect(r8d0733Line(key)).toContain(r8d0733Of(key)!.text)
  })
})
