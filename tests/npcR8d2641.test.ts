import { describe, it, expect } from 'vitest'
import { R8D2641, r8d2641Of, r8d2641Line, r8d2641Level, isR8D2641, r8d2641Ids } from '../shared/social/npcR8d2641'

describe('NPC 谦逊韧', () => {
  it('每人都有谦逊韧记录', () => {
    for (const key of Object.keys(R8D2641)) {
      const v = r8d2641Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2641Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2641)[0]
    const v = r8d2641Of(key)!
    v.text = '污染'
    expect(r8d2641Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2641Of(bad)).toBeNull()
      expect(r8d2641Line(bad)).toBe('')
      expect(r8d2641Level(bad)).toBe(0)
      expect(isR8D2641(bad)).toBe(false)
    }
  })

  it('r8d2641Ids 与表键一致', () => {
    expect(r8d2641Ids()).toEqual(Object.keys(R8D2641))
  })

  it('r8d2641Level / isR8D2641 一致', () => {
    for (const key of Object.keys(R8D2641)) expect(r8d2641Level(key)).toBe(r8d2641Of(key)!.level)
    const hit = Object.keys(R8D2641).find((k) => r8d2641Level(k) >= 1)!
    expect(isR8D2641(hit)).toBe(true)
    expect(isR8D2641('nope')).toBe(false)
  })

  it('r8d2641Line 含文字', () => {
    const key = Object.keys(R8D2641)[0]
    expect(r8d2641Line(key)).toContain(r8d2641Of(key)!.text)
  })
})
