import { describe, it, expect } from 'vitest'
import { R8D0265, r8d0265Of, r8d0265Line, r8d0265Level, isR8D0265, r8d0265Ids } from '../shared/social/npcR8d0265'

describe('NPC 自信性', () => {
  it('每人都有自信性记录', () => {
    for (const key of Object.keys(R8D0265)) {
      const v = r8d0265Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0265Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0265)[0]
    const v = r8d0265Of(key)!
    v.text = '污染'
    expect(r8d0265Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0265Of(bad)).toBeNull()
      expect(r8d0265Line(bad)).toBe('')
      expect(r8d0265Level(bad)).toBe(0)
      expect(isR8D0265(bad)).toBe(false)
    }
  })

  it('r8d0265Ids 与表键一致', () => {
    expect(r8d0265Ids()).toEqual(Object.keys(R8D0265))
  })

  it('r8d0265Level / isR8D0265 一致', () => {
    for (const key of Object.keys(R8D0265)) expect(r8d0265Level(key)).toBe(r8d0265Of(key)!.level)
    const hit = Object.keys(R8D0265).find((k) => r8d0265Level(k) >= 5)!
    expect(isR8D0265(hit)).toBe(true)
    expect(isR8D0265('nope')).toBe(false)
  })

  it('r8d0265Line 含文字', () => {
    const key = Object.keys(R8D0265)[0]
    expect(r8d0265Line(key)).toContain(r8d0265Of(key)!.text)
  })
})
