import { describe, it, expect } from 'vitest'
import { R8D2134, r8d2134Of, r8d2134Line, r8d2134Level, isR8D2134, r8d2134Ids } from '../shared/social/npcR8d2134'

describe('NPC 乐观姿', () => {
  it('每人都有乐观姿记录', () => {
    for (const key of Object.keys(R8D2134)) {
      const v = r8d2134Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2134Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2134)[0]
    const v = r8d2134Of(key)!
    v.text = '污染'
    expect(r8d2134Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2134Of(bad)).toBeNull()
      expect(r8d2134Line(bad)).toBe('')
      expect(r8d2134Level(bad)).toBe(0)
      expect(isR8D2134(bad)).toBe(false)
    }
  })

  it('r8d2134Ids 与表键一致', () => {
    expect(r8d2134Ids()).toEqual(Object.keys(R8D2134))
  })

  it('r8d2134Level / isR8D2134 一致', () => {
    for (const key of Object.keys(R8D2134)) expect(r8d2134Level(key)).toBe(r8d2134Of(key)!.level)
    const hit = Object.keys(R8D2134).find((k) => r8d2134Level(k) >= 4)!
    expect(isR8D2134(hit)).toBe(true)
    expect(isR8D2134('nope')).toBe(false)
  })

  it('r8d2134Line 含文字', () => {
    const key = Object.keys(R8D2134)[0]
    expect(r8d2134Line(key)).toContain(r8d2134Of(key)!.text)
  })
})
