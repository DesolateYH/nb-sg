import { describe, it, expect } from 'vitest'
import { R8D0424, r8d0424Of, r8d0424Line, r8d0424Level, isR8D0424, r8d0424Ids } from '../shared/social/npcR8d0424'

describe('NPC 细心气', () => {
  it('每人都有细心气记录', () => {
    for (const key of Object.keys(R8D0424)) {
      const v = r8d0424Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0424Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0424)[0]
    const v = r8d0424Of(key)!
    v.text = '污染'
    expect(r8d0424Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0424Of(bad)).toBeNull()
      expect(r8d0424Line(bad)).toBe('')
      expect(r8d0424Level(bad)).toBe(0)
      expect(isR8D0424(bad)).toBe(false)
    }
  })

  it('r8d0424Ids 与表键一致', () => {
    expect(r8d0424Ids()).toEqual(Object.keys(R8D0424))
  })

  it('r8d0424Level / isR8D0424 一致', () => {
    for (const key of Object.keys(R8D0424)) expect(r8d0424Level(key)).toBe(r8d0424Of(key)!.level)
    const hit = Object.keys(R8D0424).find((k) => r8d0424Level(k) >= 4)!
    expect(isR8D0424(hit)).toBe(true)
    expect(isR8D0424('nope')).toBe(false)
  })

  it('r8d0424Line 含文字', () => {
    const key = Object.keys(R8D0424)[0]
    expect(r8d0424Line(key)).toContain(r8d0424Of(key)!.text)
  })
})
