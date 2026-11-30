import { describe, it, expect } from 'vitest'
import { R8D2146, r8d2146Of, r8d2146Line, r8d2146Level, isR8D2146, r8d2146Ids } from '../shared/social/npcR8d2146'

describe('NPC 机警姿', () => {
  it('每人都有机警姿记录', () => {
    for (const key of Object.keys(R8D2146)) {
      const v = r8d2146Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2146Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2146)[0]
    const v = r8d2146Of(key)!
    v.text = '污染'
    expect(r8d2146Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2146Of(bad)).toBeNull()
      expect(r8d2146Line(bad)).toBe('')
      expect(r8d2146Level(bad)).toBe(0)
      expect(isR8D2146(bad)).toBe(false)
    }
  })

  it('r8d2146Ids 与表键一致', () => {
    expect(r8d2146Ids()).toEqual(Object.keys(R8D2146))
  })

  it('r8d2146Level / isR8D2146 一致', () => {
    for (const key of Object.keys(R8D2146)) expect(r8d2146Level(key)).toBe(r8d2146Of(key)!.level)
    const hit = Object.keys(R8D2146).find((k) => r8d2146Level(k) >= 1)!
    expect(isR8D2146(hit)).toBe(true)
    expect(isR8D2146('nope')).toBe(false)
  })

  it('r8d2146Line 含文字', () => {
    const key = Object.keys(R8D2146)[0]
    expect(r8d2146Line(key)).toContain(r8d2146Of(key)!.text)
  })
})
