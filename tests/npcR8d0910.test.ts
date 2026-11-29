import { describe, it, expect } from 'vitest'
import { R8D0910, r8d0910Of, r8d0910Line, r8d0910Level, isR8D0910, r8d0910Ids } from '../shared/social/npcR8d0910'

describe('NPC 冷静锋', () => {
  it('每人都有冷静锋记录', () => {
    for (const key of Object.keys(R8D0910)) {
      const v = r8d0910Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0910Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0910)[0]
    const v = r8d0910Of(key)!
    v.text = '污染'
    expect(r8d0910Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0910Of(bad)).toBeNull()
      expect(r8d0910Line(bad)).toBe('')
      expect(r8d0910Level(bad)).toBe(0)
      expect(isR8D0910(bad)).toBe(false)
    }
  })

  it('r8d0910Ids 与表键一致', () => {
    expect(r8d0910Ids()).toEqual(Object.keys(R8D0910))
  })

  it('r8d0910Level / isR8D0910 一致', () => {
    for (const key of Object.keys(R8D0910)) expect(r8d0910Level(key)).toBe(r8d0910Of(key)!.level)
    const hit = Object.keys(R8D0910).find((k) => r8d0910Level(k) >= 5)!
    expect(isR8D0910(hit)).toBe(true)
    expect(isR8D0910('nope')).toBe(false)
  })

  it('r8d0910Line 含文字', () => {
    const key = Object.keys(R8D0910)[0]
    expect(r8d0910Line(key)).toContain(r8d0910Of(key)!.text)
  })
})
