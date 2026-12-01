import { describe, it, expect } from 'vitest'
import { R8D2281, r8d2281Of, r8d2281Line, r8d2281Level, isR8D2281, r8d2281Ids } from '../shared/social/npcR8d2281'

describe('NPC 体贴态', () => {
  it('每人都有体贴态记录', () => {
    for (const key of Object.keys(R8D2281)) {
      const v = r8d2281Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2281Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2281)[0]
    const v = r8d2281Of(key)!
    v.text = '污染'
    expect(r8d2281Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2281Of(bad)).toBeNull()
      expect(r8d2281Line(bad)).toBe('')
      expect(r8d2281Level(bad)).toBe(0)
      expect(isR8D2281(bad)).toBe(false)
    }
  })

  it('r8d2281Ids 与表键一致', () => {
    expect(r8d2281Ids()).toEqual(Object.keys(R8D2281))
  })

  it('r8d2281Level / isR8D2281 一致', () => {
    for (const key of Object.keys(R8D2281)) expect(r8d2281Level(key)).toBe(r8d2281Of(key)!.level)
    const hit = Object.keys(R8D2281).find((k) => r8d2281Level(k) >= 1)!
    expect(isR8D2281(hit)).toBe(true)
    expect(isR8D2281('nope')).toBe(false)
  })

  it('r8d2281Line 含文字', () => {
    const key = Object.keys(R8D2281)[0]
    expect(r8d2281Line(key)).toContain(r8d2281Of(key)!.text)
  })
})
