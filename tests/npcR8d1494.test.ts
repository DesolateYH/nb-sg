import { describe, it, expect } from 'vitest'
import { R8D1494, r8d1494Of, r8d1494Line, r8d1494Level, isR8D1494, r8d1494Ids } from '../shared/social/npcR8d1494'

describe('NPC 慷慨思', () => {
  it('每人都有慷慨思记录', () => {
    for (const key of Object.keys(R8D1494)) {
      const v = r8d1494Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1494Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1494)[0]
    const v = r8d1494Of(key)!
    v.text = '污染'
    expect(r8d1494Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1494Of(bad)).toBeNull()
      expect(r8d1494Line(bad)).toBe('')
      expect(r8d1494Level(bad)).toBe(0)
      expect(isR8D1494(bad)).toBe(false)
    }
  })

  it('r8d1494Ids 与表键一致', () => {
    expect(r8d1494Ids()).toEqual(Object.keys(R8D1494))
  })

  it('r8d1494Level / isR8D1494 一致', () => {
    for (const key of Object.keys(R8D1494)) expect(r8d1494Level(key)).toBe(r8d1494Of(key)!.level)
    const hit = Object.keys(R8D1494).find((k) => r8d1494Level(k) >= 4)!
    expect(isR8D1494(hit)).toBe(true)
    expect(isR8D1494('nope')).toBe(false)
  })

  it('r8d1494Line 含文字', () => {
    const key = Object.keys(R8D1494)[0]
    expect(r8d1494Line(key)).toContain(r8d1494Of(key)!.text)
  })
})
