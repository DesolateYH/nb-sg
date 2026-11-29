import { describe, it, expect } from 'vitest'
import { R8D0622, r8d0622Of, r8d0622Line, r8d0622Level, isR8D0622, r8d0622Ids } from '../shared/social/npcR8d0622'

describe('NPC 严谨韵', () => {
  it('每人都有严谨韵记录', () => {
    for (const key of Object.keys(R8D0622)) {
      const v = r8d0622Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0622Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0622)[0]
    const v = r8d0622Of(key)!
    v.text = '污染'
    expect(r8d0622Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0622Of(bad)).toBeNull()
      expect(r8d0622Line(bad)).toBe('')
      expect(r8d0622Level(bad)).toBe(0)
      expect(isR8D0622(bad)).toBe(false)
    }
  })

  it('r8d0622Ids 与表键一致', () => {
    expect(r8d0622Ids()).toEqual(Object.keys(R8D0622))
  })

  it('r8d0622Level / isR8D0622 一致', () => {
    for (const key of Object.keys(R8D0622)) expect(r8d0622Level(key)).toBe(r8d0622Of(key)!.level)
    const hit = Object.keys(R8D0622).find((k) => r8d0622Level(k) >= 2)!
    expect(isR8D0622(hit)).toBe(true)
    expect(isR8D0622('nope')).toBe(false)
  })

  it('r8d0622Line 含文字', () => {
    const key = Object.keys(R8D0622)[0]
    expect(r8d0622Line(key)).toContain(r8d0622Of(key)!.text)
  })
})
