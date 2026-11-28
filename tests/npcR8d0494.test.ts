import { describe, it, expect } from 'vitest'
import { R8D0494, r8d0494Of, r8d0494Line, r8d0494Level, isR8D0494, r8d0494Ids } from '../shared/social/npcR8d0494'

describe('NPC 慷慨气', () => {
  it('每人都有慷慨气记录', () => {
    for (const key of Object.keys(R8D0494)) {
      const v = r8d0494Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0494Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0494)[0]
    const v = r8d0494Of(key)!
    v.text = '污染'
    expect(r8d0494Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0494Of(bad)).toBeNull()
      expect(r8d0494Line(bad)).toBe('')
      expect(r8d0494Level(bad)).toBe(0)
      expect(isR8D0494(bad)).toBe(false)
    }
  })

  it('r8d0494Ids 与表键一致', () => {
    expect(r8d0494Ids()).toEqual(Object.keys(R8D0494))
  })

  it('r8d0494Level / isR8D0494 一致', () => {
    for (const key of Object.keys(R8D0494)) expect(r8d0494Level(key)).toBe(r8d0494Of(key)!.level)
    const hit = Object.keys(R8D0494).find((k) => r8d0494Level(k) >= 4)!
    expect(isR8D0494(hit)).toBe(true)
    expect(isR8D0494('nope')).toBe(false)
  })

  it('r8d0494Line 含文字', () => {
    const key = Object.keys(R8D0494)[0]
    expect(r8d0494Line(key)).toContain(r8d0494Of(key)!.text)
  })
})
