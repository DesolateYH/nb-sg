import { describe, it, expect } from 'vitest'
import { R8D0137, r8d0137Of, r8d0137Line, r8d0137Level, isR8D0137, r8d0137Ids } from '../shared/social/npcR8d0137'

describe('NPC 宽容感', () => {
  it('每人都有宽容感记录', () => {
    for (const key of Object.keys(R8D0137)) {
      const v = r8d0137Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0137Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0137)[0]
    const v = r8d0137Of(key)!
    v.text = '污染'
    expect(r8d0137Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0137Of(bad)).toBeNull()
      expect(r8d0137Line(bad)).toBe('')
      expect(r8d0137Level(bad)).toBe(0)
      expect(isR8D0137(bad)).toBe(false)
    }
  })

  it('r8d0137Ids 与表键一致', () => {
    expect(r8d0137Ids()).toEqual(Object.keys(R8D0137))
  })

  it('r8d0137Level / isR8D0137 一致', () => {
    for (const key of Object.keys(R8D0137)) expect(r8d0137Level(key)).toBe(r8d0137Of(key)!.level)
    const hit = Object.keys(R8D0137).find((k) => r8d0137Level(k) >= 2)!
    expect(isR8D0137(hit)).toBe(true)
    expect(isR8D0137('nope')).toBe(false)
  })

  it('r8d0137Line 含文字', () => {
    const key = Object.keys(R8D0137)[0]
    expect(r8d0137Line(key)).toContain(r8d0137Of(key)!.text)
  })
})
