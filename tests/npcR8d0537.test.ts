import { describe, it, expect } from 'vitest'
import { R8D0537, r8d0537Of, r8d0537Line, r8d0537Level, isR8D0537, r8d0537Ids } from '../shared/social/npcR8d0537'

describe('NPC 宽容神', () => {
  it('每人都有宽容神记录', () => {
    for (const key of Object.keys(R8D0537)) {
      const v = r8d0537Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0537Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0537)[0]
    const v = r8d0537Of(key)!
    v.text = '污染'
    expect(r8d0537Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0537Of(bad)).toBeNull()
      expect(r8d0537Line(bad)).toBe('')
      expect(r8d0537Level(bad)).toBe(0)
      expect(isR8D0537(bad)).toBe(false)
    }
  })

  it('r8d0537Ids 与表键一致', () => {
    expect(r8d0537Ids()).toEqual(Object.keys(R8D0537))
  })

  it('r8d0537Level / isR8D0537 一致', () => {
    for (const key of Object.keys(R8D0537)) expect(r8d0537Level(key)).toBe(r8d0537Of(key)!.level)
    const hit = Object.keys(R8D0537).find((k) => r8d0537Level(k) >= 2)!
    expect(isR8D0537(hit)).toBe(true)
    expect(isR8D0537('nope')).toBe(false)
  })

  it('r8d0537Line 含文字', () => {
    const key = Object.keys(R8D0537)[0]
    expect(r8d0537Line(key)).toContain(r8d0537Of(key)!.text)
  })
})
