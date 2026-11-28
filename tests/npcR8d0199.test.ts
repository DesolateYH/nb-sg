import { describe, it, expect } from 'vitest'
import { R8D0199, r8d0199Of, r8d0199Line, r8d0199Level, isR8D0199, r8d0199Ids } from '../shared/social/npcR8d0199'

describe('NPC 机智感', () => {
  it('每人都有机智感记录', () => {
    for (const key of Object.keys(R8D0199)) {
      const v = r8d0199Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0199Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0199)[0]
    const v = r8d0199Of(key)!
    v.text = '污染'
    expect(r8d0199Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0199Of(bad)).toBeNull()
      expect(r8d0199Line(bad)).toBe('')
      expect(r8d0199Level(bad)).toBe(0)
      expect(isR8D0199(bad)).toBe(false)
    }
  })

  it('r8d0199Ids 与表键一致', () => {
    expect(r8d0199Ids()).toEqual(Object.keys(R8D0199))
  })

  it('r8d0199Level / isR8D0199 一致', () => {
    for (const key of Object.keys(R8D0199)) expect(r8d0199Level(key)).toBe(r8d0199Of(key)!.level)
    const hit = Object.keys(R8D0199).find((k) => r8d0199Level(k) >= 4)!
    expect(isR8D0199(hit)).toBe(true)
    expect(isR8D0199('nope')).toBe(false)
  })

  it('r8d0199Line 含文字', () => {
    const key = Object.keys(R8D0199)[0]
    expect(r8d0199Line(key)).toContain(r8d0199Of(key)!.text)
  })
})
