import { describe, it, expect } from 'vitest'
import { R8D2038, r8d2038Of, r8d2038Line, r8d2038Level, isR8D2038, r8d2038Ids } from '../shared/social/npcR8d2038'

describe('NPC 和善风', () => {
  it('每人都有和善风记录', () => {
    for (const key of Object.keys(R8D2038)) {
      const v = r8d2038Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2038Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2038)[0]
    const v = r8d2038Of(key)!
    v.text = '污染'
    expect(r8d2038Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2038Of(bad)).toBeNull()
      expect(r8d2038Line(bad)).toBe('')
      expect(r8d2038Level(bad)).toBe(0)
      expect(isR8D2038(bad)).toBe(false)
    }
  })

  it('r8d2038Ids 与表键一致', () => {
    expect(r8d2038Ids()).toEqual(Object.keys(R8D2038))
  })

  it('r8d2038Level / isR8D2038 一致', () => {
    for (const key of Object.keys(R8D2038)) expect(r8d2038Level(key)).toBe(r8d2038Of(key)!.level)
    const hit = Object.keys(R8D2038).find((k) => r8d2038Level(k) >= 3)!
    expect(isR8D2038(hit)).toBe(true)
    expect(isR8D2038('nope')).toBe(false)
  })

  it('r8d2038Line 含文字', () => {
    const key = Object.keys(R8D2038)[0]
    expect(r8d2038Line(key)).toContain(r8d2038Of(key)!.text)
  })
})
