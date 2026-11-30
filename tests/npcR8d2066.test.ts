import { describe, it, expect } from 'vitest'
import { R8D2066, r8d2066Of, r8d2066Line, r8d2066Level, isR8D2066, r8d2066Ids } from '../shared/social/npcR8d2066'

describe('NPC 自强风', () => {
  it('每人都有自强风记录', () => {
    for (const key of Object.keys(R8D2066)) {
      const v = r8d2066Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2066Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2066)[0]
    const v = r8d2066Of(key)!
    v.text = '污染'
    expect(r8d2066Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2066Of(bad)).toBeNull()
      expect(r8d2066Line(bad)).toBe('')
      expect(r8d2066Level(bad)).toBe(0)
      expect(isR8D2066(bad)).toBe(false)
    }
  })

  it('r8d2066Ids 与表键一致', () => {
    expect(r8d2066Ids()).toEqual(Object.keys(R8D2066))
  })

  it('r8d2066Level / isR8D2066 一致', () => {
    for (const key of Object.keys(R8D2066)) expect(r8d2066Level(key)).toBe(r8d2066Of(key)!.level)
    const hit = Object.keys(R8D2066).find((k) => r8d2066Level(k) >= 1)!
    expect(isR8D2066(hit)).toBe(true)
    expect(isR8D2066('nope')).toBe(false)
  })

  it('r8d2066Line 含文字', () => {
    const key = Object.keys(R8D2066)[0]
    expect(r8d2066Line(key)).toContain(r8d2066Of(key)!.text)
  })
})
