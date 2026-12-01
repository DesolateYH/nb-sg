import { describe, it, expect } from 'vitest'
import { R8D2714, r8d2714Of, r8d2714Line, r8d2714Level, isR8D2714, r8d2714Ids } from '../shared/social/npcR8d2714'

describe('NPC 决绝朗', () => {
  it('每人都有决绝朗记录', () => {
    for (const key of Object.keys(R8D2714)) {
      const v = r8d2714Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2714Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2714)[0]
    const v = r8d2714Of(key)!
    v.text = '污染'
    expect(r8d2714Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2714Of(bad)).toBeNull()
      expect(r8d2714Line(bad)).toBe('')
      expect(r8d2714Level(bad)).toBe(0)
      expect(isR8D2714(bad)).toBe(false)
    }
  })

  it('r8d2714Ids 与表键一致', () => {
    expect(r8d2714Ids()).toEqual(Object.keys(R8D2714))
  })

  it('r8d2714Level / isR8D2714 一致', () => {
    for (const key of Object.keys(R8D2714)) expect(r8d2714Level(key)).toBe(r8d2714Of(key)!.level)
    const hit = Object.keys(R8D2714).find((k) => r8d2714Level(k) >= 4)!
    expect(isR8D2714(hit)).toBe(true)
    expect(isR8D2714('nope')).toBe(false)
  })

  it('r8d2714Line 含文字', () => {
    const key = Object.keys(R8D2714)[0]
    expect(r8d2714Line(key)).toContain(r8d2714Of(key)!.text)
  })
})
