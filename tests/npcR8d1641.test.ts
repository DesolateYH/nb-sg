import { describe, it, expect } from 'vitest'
import { R8D1641, r8d1641Of, r8d1641Line, r8d1641Level, isR8D1641, r8d1641Ids } from '../shared/social/npcR8d1641'

describe('NPC 谦逊识', () => {
  it('每人都有谦逊识记录', () => {
    for (const key of Object.keys(R8D1641)) {
      const v = r8d1641Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1641Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1641)[0]
    const v = r8d1641Of(key)!
    v.text = '污染'
    expect(r8d1641Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1641Of(bad)).toBeNull()
      expect(r8d1641Line(bad)).toBe('')
      expect(r8d1641Level(bad)).toBe(0)
      expect(isR8D1641(bad)).toBe(false)
    }
  })

  it('r8d1641Ids 与表键一致', () => {
    expect(r8d1641Ids()).toEqual(Object.keys(R8D1641))
  })

  it('r8d1641Level / isR8D1641 一致', () => {
    for (const key of Object.keys(R8D1641)) expect(r8d1641Level(key)).toBe(r8d1641Of(key)!.level)
    const hit = Object.keys(R8D1641).find((k) => r8d1641Level(k) >= 1)!
    expect(isR8D1641(hit)).toBe(true)
    expect(isR8D1641('nope')).toBe(false)
  })

  it('r8d1641Line 含文字', () => {
    const key = Object.keys(R8D1641)[0]
    expect(r8d1641Line(key)).toContain(r8d1641Of(key)!.text)
  })
})
