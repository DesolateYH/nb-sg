import { describe, it, expect } from 'vitest'
import { R8D1622, r8d1622Of, r8d1622Line, r8d1622Level, isR8D1622, r8d1622Ids } from '../shared/social/npcR8d1622'

describe('NPC 严谨识', () => {
  it('每人都有严谨识记录', () => {
    for (const key of Object.keys(R8D1622)) {
      const v = r8d1622Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1622Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1622)[0]
    const v = r8d1622Of(key)!
    v.text = '污染'
    expect(r8d1622Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1622Of(bad)).toBeNull()
      expect(r8d1622Line(bad)).toBe('')
      expect(r8d1622Level(bad)).toBe(0)
      expect(isR8D1622(bad)).toBe(false)
    }
  })

  it('r8d1622Ids 与表键一致', () => {
    expect(r8d1622Ids()).toEqual(Object.keys(R8D1622))
  })

  it('r8d1622Level / isR8D1622 一致', () => {
    for (const key of Object.keys(R8D1622)) expect(r8d1622Level(key)).toBe(r8d1622Of(key)!.level)
    const hit = Object.keys(R8D1622).find((k) => r8d1622Level(k) >= 2)!
    expect(isR8D1622(hit)).toBe(true)
    expect(isR8D1622('nope')).toBe(false)
  })

  it('r8d1622Line 含文字', () => {
    const key = Object.keys(R8D1622)[0]
    expect(r8d1622Line(key)).toContain(r8d1622Of(key)!.text)
  })
})
