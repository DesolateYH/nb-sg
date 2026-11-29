import { describe, it, expect } from 'vitest'
import { R8D0679, r8d0679Of, r8d0679Line, r8d0679Level, isR8D0679, r8d0679Ids } from '../shared/social/npcR8d0679'

describe('NPC 细腻韵', () => {
  it('每人都有细腻韵记录', () => {
    for (const key of Object.keys(R8D0679)) {
      const v = r8d0679Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0679Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0679)[0]
    const v = r8d0679Of(key)!
    v.text = '污染'
    expect(r8d0679Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0679Of(bad)).toBeNull()
      expect(r8d0679Line(bad)).toBe('')
      expect(r8d0679Level(bad)).toBe(0)
      expect(isR8D0679(bad)).toBe(false)
    }
  })

  it('r8d0679Ids 与表键一致', () => {
    expect(r8d0679Ids()).toEqual(Object.keys(R8D0679))
  })

  it('r8d0679Level / isR8D0679 一致', () => {
    for (const key of Object.keys(R8D0679)) expect(r8d0679Level(key)).toBe(r8d0679Of(key)!.level)
    const hit = Object.keys(R8D0679).find((k) => r8d0679Level(k) >= 4)!
    expect(isR8D0679(hit)).toBe(true)
    expect(isR8D0679('nope')).toBe(false)
  })

  it('r8d0679Line 含文字', () => {
    const key = Object.keys(R8D0679)[0]
    expect(r8d0679Line(key)).toContain(r8d0679Of(key)!.text)
  })
})
