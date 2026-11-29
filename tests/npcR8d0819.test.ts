import { describe, it, expect } from 'vitest'
import { R8D0819, r8d0819Of, r8d0819Line, r8d0819Level, isR8D0819, r8d0819Ids } from '../shared/social/npcR8d0819'

describe('NPC 勤快胆', () => {
  it('每人都有勤快胆记录', () => {
    for (const key of Object.keys(R8D0819)) {
      const v = r8d0819Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0819Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0819)[0]
    const v = r8d0819Of(key)!
    v.text = '污染'
    expect(r8d0819Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0819Of(bad)).toBeNull()
      expect(r8d0819Line(bad)).toBe('')
      expect(r8d0819Level(bad)).toBe(0)
      expect(isR8D0819(bad)).toBe(false)
    }
  })

  it('r8d0819Ids 与表键一致', () => {
    expect(r8d0819Ids()).toEqual(Object.keys(R8D0819))
  })

  it('r8d0819Level / isR8D0819 一致', () => {
    for (const key of Object.keys(R8D0819)) expect(r8d0819Level(key)).toBe(r8d0819Of(key)!.level)
    const hit = Object.keys(R8D0819).find((k) => r8d0819Level(k) >= 4)!
    expect(isR8D0819(hit)).toBe(true)
    expect(isR8D0819('nope')).toBe(false)
  })

  it('r8d0819Line 含文字', () => {
    const key = Object.keys(R8D0819)[0]
    expect(r8d0819Line(key)).toContain(r8d0819Of(key)!.text)
  })
})
