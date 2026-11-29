import { describe, it, expect } from 'vitest'
import { R8D0918, r8d0918Of, r8d0918Line, r8d0918Level, isR8D0918, r8d0918Ids } from '../shared/social/npcR8d0918'

describe('NPC 勤勉锋', () => {
  it('每人都有勤勉锋记录', () => {
    for (const key of Object.keys(R8D0918)) {
      const v = r8d0918Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0918Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0918)[0]
    const v = r8d0918Of(key)!
    v.text = '污染'
    expect(r8d0918Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0918Of(bad)).toBeNull()
      expect(r8d0918Line(bad)).toBe('')
      expect(r8d0918Level(bad)).toBe(0)
      expect(isR8D0918(bad)).toBe(false)
    }
  })

  it('r8d0918Ids 与表键一致', () => {
    expect(r8d0918Ids()).toEqual(Object.keys(R8D0918))
  })

  it('r8d0918Level / isR8D0918 一致', () => {
    for (const key of Object.keys(R8D0918)) expect(r8d0918Level(key)).toBe(r8d0918Of(key)!.level)
    const hit = Object.keys(R8D0918).find((k) => r8d0918Level(k) >= 3)!
    expect(isR8D0918(hit)).toBe(true)
    expect(isR8D0918('nope')).toBe(false)
  })

  it('r8d0918Line 含文字', () => {
    const key = Object.keys(R8D0918)[0]
    expect(r8d0918Line(key)).toContain(r8d0918Of(key)!.text)
  })
})
