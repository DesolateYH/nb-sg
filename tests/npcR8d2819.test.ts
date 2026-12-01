import { describe, it, expect } from 'vitest'
import { R8D2819, r8d2819Of, r8d2819Line, r8d2819Level, isR8D2819, r8d2819Ids } from '../shared/social/npcR8d2819'

describe('NPC 勤快肃', () => {
  it('每人都有勤快肃记录', () => {
    for (const key of Object.keys(R8D2819)) {
      const v = r8d2819Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2819Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2819)[0]
    const v = r8d2819Of(key)!
    v.text = '污染'
    expect(r8d2819Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2819Of(bad)).toBeNull()
      expect(r8d2819Line(bad)).toBe('')
      expect(r8d2819Level(bad)).toBe(0)
      expect(isR8D2819(bad)).toBe(false)
    }
  })

  it('r8d2819Ids 与表键一致', () => {
    expect(r8d2819Ids()).toEqual(Object.keys(R8D2819))
  })

  it('r8d2819Level / isR8D2819 一致', () => {
    for (const key of Object.keys(R8D2819)) expect(r8d2819Level(key)).toBe(r8d2819Of(key)!.level)
    const hit = Object.keys(R8D2819).find((k) => r8d2819Level(k) >= 4)!
    expect(isR8D2819(hit)).toBe(true)
    expect(isR8D2819('nope')).toBe(false)
  })

  it('r8d2819Line 含文字', () => {
    const key = Object.keys(R8D2819)[0]
    expect(r8d2819Line(key)).toContain(r8d2819Of(key)!.text)
  })
})
