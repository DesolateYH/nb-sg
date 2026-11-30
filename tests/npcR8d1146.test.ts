import { describe, it, expect } from 'vitest'
import { R8D1146, r8d1146Of, r8d1146Line, r8d1146Level, isR8D1146, r8d1146Ids } from '../shared/social/npcR8d1146'

describe('NPC 机警情', () => {
  it('每人都有机警情记录', () => {
    for (const key of Object.keys(R8D1146)) {
      const v = r8d1146Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1146Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1146)[0]
    const v = r8d1146Of(key)!
    v.text = '污染'
    expect(r8d1146Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1146Of(bad)).toBeNull()
      expect(r8d1146Line(bad)).toBe('')
      expect(r8d1146Level(bad)).toBe(0)
      expect(isR8D1146(bad)).toBe(false)
    }
  })

  it('r8d1146Ids 与表键一致', () => {
    expect(r8d1146Ids()).toEqual(Object.keys(R8D1146))
  })

  it('r8d1146Level / isR8D1146 一致', () => {
    for (const key of Object.keys(R8D1146)) expect(r8d1146Level(key)).toBe(r8d1146Of(key)!.level)
    const hit = Object.keys(R8D1146).find((k) => r8d1146Level(k) >= 1)!
    expect(isR8D1146(hit)).toBe(true)
    expect(isR8D1146('nope')).toBe(false)
  })

  it('r8d1146Line 含文字', () => {
    const key = Object.keys(R8D1146)[0]
    expect(r8d1146Line(key)).toContain(r8d1146Of(key)!.text)
  })
})
