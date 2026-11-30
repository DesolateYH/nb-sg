import { describe, it, expect } from 'vitest'
import { R8D2082, r8d2082Of, r8d2082Line, r8d2082Level, isR8D2082, r8d2082Ids } from '../shared/social/npcR8d2082'

describe('NPC 周到风', () => {
  it('每人都有周到风记录', () => {
    for (const key of Object.keys(R8D2082)) {
      const v = r8d2082Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2082Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2082)[0]
    const v = r8d2082Of(key)!
    v.text = '污染'
    expect(r8d2082Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2082Of(bad)).toBeNull()
      expect(r8d2082Line(bad)).toBe('')
      expect(r8d2082Level(bad)).toBe(0)
      expect(isR8D2082(bad)).toBe(false)
    }
  })

  it('r8d2082Ids 与表键一致', () => {
    expect(r8d2082Ids()).toEqual(Object.keys(R8D2082))
  })

  it('r8d2082Level / isR8D2082 一致', () => {
    for (const key of Object.keys(R8D2082)) expect(r8d2082Level(key)).toBe(r8d2082Of(key)!.level)
    const hit = Object.keys(R8D2082).find((k) => r8d2082Level(k) >= 2)!
    expect(isR8D2082(hit)).toBe(true)
    expect(isR8D2082('nope')).toBe(false)
  })

  it('r8d2082Line 含文字', () => {
    const key = Object.keys(R8D2082)[0]
    expect(r8d2082Line(key)).toContain(r8d2082Of(key)!.text)
  })
})
