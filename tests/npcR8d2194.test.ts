import { describe, it, expect } from 'vitest'
import { R8D2194, r8d2194Of, r8d2194Line, r8d2194Level, isR8D2194, r8d2194Ids } from '../shared/social/npcR8d2194'

describe('NPC 慷慨姿', () => {
  it('每人都有慷慨姿记录', () => {
    for (const key of Object.keys(R8D2194)) {
      const v = r8d2194Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2194Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2194)[0]
    const v = r8d2194Of(key)!
    v.text = '污染'
    expect(r8d2194Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2194Of(bad)).toBeNull()
      expect(r8d2194Line(bad)).toBe('')
      expect(r8d2194Level(bad)).toBe(0)
      expect(isR8D2194(bad)).toBe(false)
    }
  })

  it('r8d2194Ids 与表键一致', () => {
    expect(r8d2194Ids()).toEqual(Object.keys(R8D2194))
  })

  it('r8d2194Level / isR8D2194 一致', () => {
    for (const key of Object.keys(R8D2194)) expect(r8d2194Level(key)).toBe(r8d2194Of(key)!.level)
    const hit = Object.keys(R8D2194).find((k) => r8d2194Level(k) >= 4)!
    expect(isR8D2194(hit)).toBe(true)
    expect(isR8D2194('nope')).toBe(false)
  })

  it('r8d2194Line 含文字', () => {
    const key = Object.keys(R8D2194)[0]
    expect(r8d2194Line(key)).toContain(r8d2194Of(key)!.text)
  })
})
