import { describe, it, expect } from 'vitest'
import { R8D0698, r8d0698Of, r8d0698Line, r8d0698Level, isR8D0698, r8d0698Ids } from '../shared/social/npcR8d0698'

describe('NPC 毅力韵', () => {
  it('每人都有毅力韵记录', () => {
    for (const key of Object.keys(R8D0698)) {
      const v = r8d0698Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0698Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0698)[0]
    const v = r8d0698Of(key)!
    v.text = '污染'
    expect(r8d0698Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0698Of(bad)).toBeNull()
      expect(r8d0698Line(bad)).toBe('')
      expect(r8d0698Level(bad)).toBe(0)
      expect(isR8D0698(bad)).toBe(false)
    }
  })

  it('r8d0698Ids 与表键一致', () => {
    expect(r8d0698Ids()).toEqual(Object.keys(R8D0698))
  })

  it('r8d0698Level / isR8D0698 一致', () => {
    for (const key of Object.keys(R8D0698)) expect(r8d0698Level(key)).toBe(r8d0698Of(key)!.level)
    const hit = Object.keys(R8D0698).find((k) => r8d0698Level(k) >= 3)!
    expect(isR8D0698(hit)).toBe(true)
    expect(isR8D0698('nope')).toBe(false)
  })

  it('r8d0698Line 含文字', () => {
    const key = Object.keys(R8D0698)[0]
    expect(r8d0698Line(key)).toContain(r8d0698Of(key)!.text)
  })
})
