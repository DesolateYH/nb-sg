import { describe, it, expect } from 'vitest'
import { R8D0760, r8d0760Of, r8d0760Line, r8d0760Level, isR8D0760, r8d0760Ids } from '../shared/social/npcR8d0760'

describe('NPC 朴实骨', () => {
  it('每人都有朴实骨记录', () => {
    for (const key of Object.keys(R8D0760)) {
      const v = r8d0760Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0760Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0760)[0]
    const v = r8d0760Of(key)!
    v.text = '污染'
    expect(r8d0760Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0760Of(bad)).toBeNull()
      expect(r8d0760Line(bad)).toBe('')
      expect(r8d0760Level(bad)).toBe(0)
      expect(isR8D0760(bad)).toBe(false)
    }
  })

  it('r8d0760Ids 与表键一致', () => {
    expect(r8d0760Ids()).toEqual(Object.keys(R8D0760))
  })

  it('r8d0760Level / isR8D0760 一致', () => {
    for (const key of Object.keys(R8D0760)) expect(r8d0760Level(key)).toBe(r8d0760Of(key)!.level)
    const hit = Object.keys(R8D0760).find((k) => r8d0760Level(k) >= 5)!
    expect(isR8D0760(hit)).toBe(true)
    expect(isR8D0760('nope')).toBe(false)
  })

  it('r8d0760Line 含文字', () => {
    const key = Object.keys(R8D0760)[0]
    expect(r8d0760Line(key)).toContain(r8d0760Of(key)!.text)
  })
})
