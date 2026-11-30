import { describe, it, expect } from 'vitest'
import { R8D2137, r8d2137Of, r8d2137Line, r8d2137Level, isR8D2137, r8d2137Ids } from '../shared/social/npcR8d2137'

describe('NPC 宽容姿', () => {
  it('每人都有宽容姿记录', () => {
    for (const key of Object.keys(R8D2137)) {
      const v = r8d2137Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2137Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2137)[0]
    const v = r8d2137Of(key)!
    v.text = '污染'
    expect(r8d2137Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2137Of(bad)).toBeNull()
      expect(r8d2137Line(bad)).toBe('')
      expect(r8d2137Level(bad)).toBe(0)
      expect(isR8D2137(bad)).toBe(false)
    }
  })

  it('r8d2137Ids 与表键一致', () => {
    expect(r8d2137Ids()).toEqual(Object.keys(R8D2137))
  })

  it('r8d2137Level / isR8D2137 一致', () => {
    for (const key of Object.keys(R8D2137)) expect(r8d2137Level(key)).toBe(r8d2137Of(key)!.level)
    const hit = Object.keys(R8D2137).find((k) => r8d2137Level(k) >= 2)!
    expect(isR8D2137(hit)).toBe(true)
    expect(isR8D2137('nope')).toBe(false)
  })

  it('r8d2137Line 含文字', () => {
    const key = Object.keys(R8D2137)[0]
    expect(r8d2137Line(key)).toContain(r8d2137Of(key)!.text)
  })
})
