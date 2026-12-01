import { describe, it, expect } from 'vitest'
import { R8D2199, r8d2199Of, r8d2199Line, r8d2199Level, isR8D2199, r8d2199Ids } from '../shared/social/npcR8d2199'

describe('NPC 机智姿', () => {
  it('每人都有机智姿记录', () => {
    for (const key of Object.keys(R8D2199)) {
      const v = r8d2199Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2199Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2199)[0]
    const v = r8d2199Of(key)!
    v.text = '污染'
    expect(r8d2199Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2199Of(bad)).toBeNull()
      expect(r8d2199Line(bad)).toBe('')
      expect(r8d2199Level(bad)).toBe(0)
      expect(isR8D2199(bad)).toBe(false)
    }
  })

  it('r8d2199Ids 与表键一致', () => {
    expect(r8d2199Ids()).toEqual(Object.keys(R8D2199))
  })

  it('r8d2199Level / isR8D2199 一致', () => {
    for (const key of Object.keys(R8D2199)) expect(r8d2199Level(key)).toBe(r8d2199Of(key)!.level)
    const hit = Object.keys(R8D2199).find((k) => r8d2199Level(k) >= 4)!
    expect(isR8D2199(hit)).toBe(true)
    expect(isR8D2199('nope')).toBe(false)
  })

  it('r8d2199Line 含文字', () => {
    const key = Object.keys(R8D2199)[0]
    expect(r8d2199Line(key)).toContain(r8d2199Of(key)!.text)
  })
})
