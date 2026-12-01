import { describe, it, expect } from 'vitest'
import { R8D2698, r8d2698Of, r8d2698Line, r8d2698Level, isR8D2698, r8d2698Ids } from '../shared/social/npcR8d2698'

describe('NPC 毅力韧', () => {
  it('每人都有毅力韧记录', () => {
    for (const key of Object.keys(R8D2698)) {
      const v = r8d2698Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2698Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2698)[0]
    const v = r8d2698Of(key)!
    v.text = '污染'
    expect(r8d2698Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2698Of(bad)).toBeNull()
      expect(r8d2698Line(bad)).toBe('')
      expect(r8d2698Level(bad)).toBe(0)
      expect(isR8D2698(bad)).toBe(false)
    }
  })

  it('r8d2698Ids 与表键一致', () => {
    expect(r8d2698Ids()).toEqual(Object.keys(R8D2698))
  })

  it('r8d2698Level / isR8D2698 一致', () => {
    for (const key of Object.keys(R8D2698)) expect(r8d2698Level(key)).toBe(r8d2698Of(key)!.level)
    const hit = Object.keys(R8D2698).find((k) => r8d2698Level(k) >= 3)!
    expect(isR8D2698(hit)).toBe(true)
    expect(isR8D2698('nope')).toBe(false)
  })

  it('r8d2698Line 含文字', () => {
    const key = Object.keys(R8D2698)[0]
    expect(r8d2698Line(key)).toContain(r8d2698Of(key)!.text)
  })
})
