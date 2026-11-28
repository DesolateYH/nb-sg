import { describe, it, expect } from 'vitest'
import { R8D0194, r8d0194Of, r8d0194Line, r8d0194Level, isR8D0194, r8d0194Ids } from '../shared/social/npcR8d0194'

describe('NPC 慷慨感', () => {
  it('每人都有慷慨感记录', () => {
    for (const key of Object.keys(R8D0194)) {
      const v = r8d0194Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0194Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0194)[0]
    const v = r8d0194Of(key)!
    v.text = '污染'
    expect(r8d0194Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0194Of(bad)).toBeNull()
      expect(r8d0194Line(bad)).toBe('')
      expect(r8d0194Level(bad)).toBe(0)
      expect(isR8D0194(bad)).toBe(false)
    }
  })

  it('r8d0194Ids 与表键一致', () => {
    expect(r8d0194Ids()).toEqual(Object.keys(R8D0194))
  })

  it('r8d0194Level / isR8D0194 一致', () => {
    for (const key of Object.keys(R8D0194)) expect(r8d0194Level(key)).toBe(r8d0194Of(key)!.level)
    const hit = Object.keys(R8D0194).find((k) => r8d0194Level(k) >= 4)!
    expect(isR8D0194(hit)).toBe(true)
    expect(isR8D0194('nope')).toBe(false)
  })

  it('r8d0194Line 含文字', () => {
    const key = Object.keys(R8D0194)[0]
    expect(r8d0194Line(key)).toContain(r8d0194Of(key)!.text)
  })
})
