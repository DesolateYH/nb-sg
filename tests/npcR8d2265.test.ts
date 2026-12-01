import { describe, it, expect } from 'vitest'
import { R8D2265, r8d2265Of, r8d2265Line, r8d2265Level, isR8D2265, r8d2265Ids } from '../shared/social/npcR8d2265'

describe('NPC 自信态', () => {
  it('每人都有自信态记录', () => {
    for (const key of Object.keys(R8D2265)) {
      const v = r8d2265Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2265Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2265)[0]
    const v = r8d2265Of(key)!
    v.text = '污染'
    expect(r8d2265Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2265Of(bad)).toBeNull()
      expect(r8d2265Line(bad)).toBe('')
      expect(r8d2265Level(bad)).toBe(0)
      expect(isR8D2265(bad)).toBe(false)
    }
  })

  it('r8d2265Ids 与表键一致', () => {
    expect(r8d2265Ids()).toEqual(Object.keys(R8D2265))
  })

  it('r8d2265Level / isR8D2265 一致', () => {
    for (const key of Object.keys(R8D2265)) expect(r8d2265Level(key)).toBe(r8d2265Of(key)!.level)
    const hit = Object.keys(R8D2265).find((k) => r8d2265Level(k) >= 5)!
    expect(isR8D2265(hit)).toBe(true)
    expect(isR8D2265('nope')).toBe(false)
  })

  it('r8d2265Line 含文字', () => {
    const key = Object.keys(R8D2265)[0]
    expect(r8d2265Line(key)).toContain(r8d2265Of(key)!.text)
  })
})
