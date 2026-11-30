import { describe, it, expect } from 'vitest'
import { R8D1218, r8d1218Of, r8d1218Line, r8d1218Level, isR8D1218, r8d1218Ids } from '../shared/social/npcR8d1218'

describe('NPC 勤勉意', () => {
  it('每人都有勤勉意记录', () => {
    for (const key of Object.keys(R8D1218)) {
      const v = r8d1218Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1218Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1218)[0]
    const v = r8d1218Of(key)!
    v.text = '污染'
    expect(r8d1218Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1218Of(bad)).toBeNull()
      expect(r8d1218Line(bad)).toBe('')
      expect(r8d1218Level(bad)).toBe(0)
      expect(isR8D1218(bad)).toBe(false)
    }
  })

  it('r8d1218Ids 与表键一致', () => {
    expect(r8d1218Ids()).toEqual(Object.keys(R8D1218))
  })

  it('r8d1218Level / isR8D1218 一致', () => {
    for (const key of Object.keys(R8D1218)) expect(r8d1218Level(key)).toBe(r8d1218Of(key)!.level)
    const hit = Object.keys(R8D1218).find((k) => r8d1218Level(k) >= 3)!
    expect(isR8D1218(hit)).toBe(true)
    expect(isR8D1218('nope')).toBe(false)
  })

  it('r8d1218Line 含文字', () => {
    const key = Object.keys(R8D1218)[0]
    expect(r8d1218Line(key)).toContain(r8d1218Of(key)!.text)
  })
})
