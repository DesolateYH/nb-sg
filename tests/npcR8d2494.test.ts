import { describe, it, expect } from 'vitest'
import { R8D2494, r8d2494Of, r8d2494Line, r8d2494Level, isR8D2494, r8d2494Ids } from '../shared/social/npcR8d2494'

describe('NPC 慷慨魄', () => {
  it('每人都有慷慨魄记录', () => {
    for (const key of Object.keys(R8D2494)) {
      const v = r8d2494Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2494Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2494)[0]
    const v = r8d2494Of(key)!
    v.text = '污染'
    expect(r8d2494Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2494Of(bad)).toBeNull()
      expect(r8d2494Line(bad)).toBe('')
      expect(r8d2494Level(bad)).toBe(0)
      expect(isR8D2494(bad)).toBe(false)
    }
  })

  it('r8d2494Ids 与表键一致', () => {
    expect(r8d2494Ids()).toEqual(Object.keys(R8D2494))
  })

  it('r8d2494Level / isR8D2494 一致', () => {
    for (const key of Object.keys(R8D2494)) expect(r8d2494Level(key)).toBe(r8d2494Of(key)!.level)
    const hit = Object.keys(R8D2494).find((k) => r8d2494Level(k) >= 4)!
    expect(isR8D2494(hit)).toBe(true)
    expect(isR8D2494('nope')).toBe(false)
  })

  it('r8d2494Line 含文字', () => {
    const key = Object.keys(R8D2494)[0]
    expect(r8d2494Line(key)).toContain(r8d2494Of(key)!.text)
  })
})
