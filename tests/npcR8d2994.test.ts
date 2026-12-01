import { describe, it, expect } from 'vitest'
import { R8D2994, r8d2994Of, r8d2994Line, r8d2994Level, isR8D2994, r8d2994Ids } from '../shared/social/npcR8d2994'

describe('NPC 慷慨穆', () => {
  it('每人都有慷慨穆记录', () => {
    for (const key of Object.keys(R8D2994)) {
      const v = r8d2994Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2994Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2994)[0]
    const v = r8d2994Of(key)!
    v.text = '污染'
    expect(r8d2994Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2994Of(bad)).toBeNull()
      expect(r8d2994Line(bad)).toBe('')
      expect(r8d2994Level(bad)).toBe(0)
      expect(isR8D2994(bad)).toBe(false)
    }
  })

  it('r8d2994Ids 与表键一致', () => {
    expect(r8d2994Ids()).toEqual(Object.keys(R8D2994))
  })

  it('r8d2994Level / isR8D2994 一致', () => {
    for (const key of Object.keys(R8D2994)) expect(r8d2994Level(key)).toBe(r8d2994Of(key)!.level)
    const hit = Object.keys(R8D2994).find((k) => r8d2994Level(k) >= 4)!
    expect(isR8D2994(hit)).toBe(true)
    expect(isR8D2994('nope')).toBe(false)
  })

  it('r8d2994Line 含文字', () => {
    const key = Object.keys(R8D2994)[0]
    expect(r8d2994Line(key)).toContain(r8d2994Of(key)!.text)
  })
})
