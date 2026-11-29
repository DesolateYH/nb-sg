import { describe, it, expect } from 'vitest'
import { R8D0714, r8d0714Of, r8d0714Line, r8d0714Level, isR8D0714, r8d0714Ids } from '../shared/social/npcR8d0714'

describe('NPC 决绝骨', () => {
  it('每人都有决绝骨记录', () => {
    for (const key of Object.keys(R8D0714)) {
      const v = r8d0714Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0714Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0714)[0]
    const v = r8d0714Of(key)!
    v.text = '污染'
    expect(r8d0714Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0714Of(bad)).toBeNull()
      expect(r8d0714Line(bad)).toBe('')
      expect(r8d0714Level(bad)).toBe(0)
      expect(isR8D0714(bad)).toBe(false)
    }
  })

  it('r8d0714Ids 与表键一致', () => {
    expect(r8d0714Ids()).toEqual(Object.keys(R8D0714))
  })

  it('r8d0714Level / isR8D0714 一致', () => {
    for (const key of Object.keys(R8D0714)) expect(r8d0714Level(key)).toBe(r8d0714Of(key)!.level)
    const hit = Object.keys(R8D0714).find((k) => r8d0714Level(k) >= 4)!
    expect(isR8D0714(hit)).toBe(true)
    expect(isR8D0714('nope')).toBe(false)
  })

  it('r8d0714Line 含文字', () => {
    const key = Object.keys(R8D0714)[0]
    expect(r8d0714Line(key)).toContain(r8d0714Of(key)!.text)
  })
})
