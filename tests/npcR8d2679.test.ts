import { describe, it, expect } from 'vitest'
import { R8D2679, r8d2679Of, r8d2679Line, r8d2679Level, isR8D2679, r8d2679Ids } from '../shared/social/npcR8d2679'

describe('NPC 细腻韧', () => {
  it('每人都有细腻韧记录', () => {
    for (const key of Object.keys(R8D2679)) {
      const v = r8d2679Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2679Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2679)[0]
    const v = r8d2679Of(key)!
    v.text = '污染'
    expect(r8d2679Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2679Of(bad)).toBeNull()
      expect(r8d2679Line(bad)).toBe('')
      expect(r8d2679Level(bad)).toBe(0)
      expect(isR8D2679(bad)).toBe(false)
    }
  })

  it('r8d2679Ids 与表键一致', () => {
    expect(r8d2679Ids()).toEqual(Object.keys(R8D2679))
  })

  it('r8d2679Level / isR8D2679 一致', () => {
    for (const key of Object.keys(R8D2679)) expect(r8d2679Level(key)).toBe(r8d2679Of(key)!.level)
    const hit = Object.keys(R8D2679).find((k) => r8d2679Level(k) >= 4)!
    expect(isR8D2679(hit)).toBe(true)
    expect(isR8D2679('nope')).toBe(false)
  })

  it('r8d2679Line 含文字', () => {
    const key = Object.keys(R8D2679)[0]
    expect(r8d2679Line(key)).toContain(r8d2679Of(key)!.text)
  })
})
