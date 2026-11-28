import { describe, it, expect } from 'vitest'
import { R8D0481, r8d0481Of, r8d0481Line, r8d0481Level, isR8D0481, r8d0481Ids } from '../shared/social/npcR8d0481'

describe('NPC 体贴气', () => {
  it('每人都有体贴气记录', () => {
    for (const key of Object.keys(R8D0481)) {
      const v = r8d0481Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0481Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0481)[0]
    const v = r8d0481Of(key)!
    v.text = '污染'
    expect(r8d0481Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0481Of(bad)).toBeNull()
      expect(r8d0481Line(bad)).toBe('')
      expect(r8d0481Level(bad)).toBe(0)
      expect(isR8D0481(bad)).toBe(false)
    }
  })

  it('r8d0481Ids 与表键一致', () => {
    expect(r8d0481Ids()).toEqual(Object.keys(R8D0481))
  })

  it('r8d0481Level / isR8D0481 一致', () => {
    for (const key of Object.keys(R8D0481)) expect(r8d0481Level(key)).toBe(r8d0481Of(key)!.level)
    const hit = Object.keys(R8D0481).find((k) => r8d0481Level(k) >= 1)!
    expect(isR8D0481(hit)).toBe(true)
    expect(isR8D0481('nope')).toBe(false)
  })

  it('r8d0481Line 含文字', () => {
    const key = Object.keys(R8D0481)[0]
    expect(r8d0481Line(key)).toContain(r8d0481Of(key)!.text)
  })
})
