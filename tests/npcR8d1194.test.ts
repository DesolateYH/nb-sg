import { describe, it, expect } from 'vitest'
import { R8D1194, r8d1194Of, r8d1194Line, r8d1194Level, isR8D1194, r8d1194Ids } from '../shared/social/npcR8d1194'

describe('NPC 慷慨情', () => {
  it('每人都有慷慨情记录', () => {
    for (const key of Object.keys(R8D1194)) {
      const v = r8d1194Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1194Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1194)[0]
    const v = r8d1194Of(key)!
    v.text = '污染'
    expect(r8d1194Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1194Of(bad)).toBeNull()
      expect(r8d1194Line(bad)).toBe('')
      expect(r8d1194Level(bad)).toBe(0)
      expect(isR8D1194(bad)).toBe(false)
    }
  })

  it('r8d1194Ids 与表键一致', () => {
    expect(r8d1194Ids()).toEqual(Object.keys(R8D1194))
  })

  it('r8d1194Level / isR8D1194 一致', () => {
    for (const key of Object.keys(R8D1194)) expect(r8d1194Level(key)).toBe(r8d1194Of(key)!.level)
    const hit = Object.keys(R8D1194).find((k) => r8d1194Level(k) >= 4)!
    expect(isR8D1194(hit)).toBe(true)
    expect(isR8D1194('nope')).toBe(false)
  })

  it('r8d1194Line 含文字', () => {
    const key = Object.keys(R8D1194)[0]
    expect(r8d1194Line(key)).toContain(r8d1194Of(key)!.text)
  })
})
