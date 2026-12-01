import { describe, it, expect } from 'vitest'
import { R8D2537, r8d2537Of, r8d2537Line, r8d2537Level, isR8D2537, r8d2537Ids } from '../shared/social/npcR8d2537'

describe('NPC 宽容锐', () => {
  it('每人都有宽容锐记录', () => {
    for (const key of Object.keys(R8D2537)) {
      const v = r8d2537Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2537Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2537)[0]
    const v = r8d2537Of(key)!
    v.text = '污染'
    expect(r8d2537Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2537Of(bad)).toBeNull()
      expect(r8d2537Line(bad)).toBe('')
      expect(r8d2537Level(bad)).toBe(0)
      expect(isR8D2537(bad)).toBe(false)
    }
  })

  it('r8d2537Ids 与表键一致', () => {
    expect(r8d2537Ids()).toEqual(Object.keys(R8D2537))
  })

  it('r8d2537Level / isR8D2537 一致', () => {
    for (const key of Object.keys(R8D2537)) expect(r8d2537Level(key)).toBe(r8d2537Of(key)!.level)
    const hit = Object.keys(R8D2537).find((k) => r8d2537Level(k) >= 2)!
    expect(isR8D2537(hit)).toBe(true)
    expect(isR8D2537('nope')).toBe(false)
  })

  it('r8d2537Line 含文字', () => {
    const key = Object.keys(R8D2537)[0]
    expect(r8d2537Line(key)).toContain(r8d2537Of(key)!.text)
  })
})
