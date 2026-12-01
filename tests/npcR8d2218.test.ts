import { describe, it, expect } from 'vitest'
import { R8D2218, r8d2218Of, r8d2218Line, r8d2218Level, isR8D2218, r8d2218Ids } from '../shared/social/npcR8d2218'

describe('NPC 勤勉态', () => {
  it('每人都有勤勉态记录', () => {
    for (const key of Object.keys(R8D2218)) {
      const v = r8d2218Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2218Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2218)[0]
    const v = r8d2218Of(key)!
    v.text = '污染'
    expect(r8d2218Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2218Of(bad)).toBeNull()
      expect(r8d2218Line(bad)).toBe('')
      expect(r8d2218Level(bad)).toBe(0)
      expect(isR8D2218(bad)).toBe(false)
    }
  })

  it('r8d2218Ids 与表键一致', () => {
    expect(r8d2218Ids()).toEqual(Object.keys(R8D2218))
  })

  it('r8d2218Level / isR8D2218 一致', () => {
    for (const key of Object.keys(R8D2218)) expect(r8d2218Level(key)).toBe(r8d2218Of(key)!.level)
    const hit = Object.keys(R8D2218).find((k) => r8d2218Level(k) >= 3)!
    expect(isR8D2218(hit)).toBe(true)
    expect(isR8D2218('nope')).toBe(false)
  })

  it('r8d2218Line 含文字', () => {
    const key = Object.keys(R8D2218)[0]
    expect(r8d2218Line(key)).toContain(r8d2218Of(key)!.text)
  })
})
