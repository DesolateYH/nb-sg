import { describe, it, expect } from 'vitest'
import { R8D0994, r8d0994Of, r8d0994Line, r8d0994Level, isR8D0994, r8d0994Ids } from '../shared/social/npcR8d0994'

describe('NPC 慷慨锋', () => {
  it('每人都有慷慨锋记录', () => {
    for (const key of Object.keys(R8D0994)) {
      const v = r8d0994Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0994Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0994)[0]
    const v = r8d0994Of(key)!
    v.text = '污染'
    expect(r8d0994Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0994Of(bad)).toBeNull()
      expect(r8d0994Line(bad)).toBe('')
      expect(r8d0994Level(bad)).toBe(0)
      expect(isR8D0994(bad)).toBe(false)
    }
  })

  it('r8d0994Ids 与表键一致', () => {
    expect(r8d0994Ids()).toEqual(Object.keys(R8D0994))
  })

  it('r8d0994Level / isR8D0994 一致', () => {
    for (const key of Object.keys(R8D0994)) expect(r8d0994Level(key)).toBe(r8d0994Of(key)!.level)
    const hit = Object.keys(R8D0994).find((k) => r8d0994Level(k) >= 4)!
    expect(isR8D0994(hit)).toBe(true)
    expect(isR8D0994('nope')).toBe(false)
  })

  it('r8d0994Line 含文字', () => {
    const key = Object.keys(R8D0994)[0]
    expect(r8d0994Line(key)).toContain(r8d0994Of(key)!.text)
  })
})
