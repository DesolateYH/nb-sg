import { describe, it, expect } from 'vitest'
import { R8D2502, r8d2502Of, r8d2502Line, r8d2502Level, isR8D2502, r8d2502Ids } from '../shared/social/npcR8d2502'

describe('NPC 睿智锐', () => {
  it('每人都有睿智锐记录', () => {
    for (const key of Object.keys(R8D2502)) {
      const v = r8d2502Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2502Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2502)[0]
    const v = r8d2502Of(key)!
    v.text = '污染'
    expect(r8d2502Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2502Of(bad)).toBeNull()
      expect(r8d2502Line(bad)).toBe('')
      expect(r8d2502Level(bad)).toBe(0)
      expect(isR8D2502(bad)).toBe(false)
    }
  })

  it('r8d2502Ids 与表键一致', () => {
    expect(r8d2502Ids()).toEqual(Object.keys(R8D2502))
  })

  it('r8d2502Level / isR8D2502 一致', () => {
    for (const key of Object.keys(R8D2502)) expect(r8d2502Level(key)).toBe(r8d2502Of(key)!.level)
    const hit = Object.keys(R8D2502).find((k) => r8d2502Level(k) >= 2)!
    expect(isR8D2502(hit)).toBe(true)
    expect(isR8D2502('nope')).toBe(false)
  })

  it('r8d2502Line 含文字', () => {
    const key = Object.keys(R8D2502)[0]
    expect(r8d2502Line(key)).toContain(r8d2502Of(key)!.text)
  })
})
