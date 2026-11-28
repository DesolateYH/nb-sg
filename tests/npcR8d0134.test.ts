import { describe, it, expect } from 'vitest'
import { R8D0134, r8d0134Of, r8d0134Line, r8d0134Level, isR8D0134, r8d0134Ids } from '../shared/social/npcR8d0134'

describe('NPC 乐观感', () => {
  it('每人都有乐观感记录', () => {
    for (const key of Object.keys(R8D0134)) {
      const v = r8d0134Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0134Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0134)[0]
    const v = r8d0134Of(key)!
    v.text = '污染'
    expect(r8d0134Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0134Of(bad)).toBeNull()
      expect(r8d0134Line(bad)).toBe('')
      expect(r8d0134Level(bad)).toBe(0)
      expect(isR8D0134(bad)).toBe(false)
    }
  })

  it('r8d0134Ids 与表键一致', () => {
    expect(r8d0134Ids()).toEqual(Object.keys(R8D0134))
  })

  it('r8d0134Level / isR8D0134 一致', () => {
    for (const key of Object.keys(R8D0134)) expect(r8d0134Level(key)).toBe(r8d0134Of(key)!.level)
    const hit = Object.keys(R8D0134).find((k) => r8d0134Level(k) >= 4)!
    expect(isR8D0134(hit)).toBe(true)
    expect(isR8D0134('nope')).toBe(false)
  })

  it('r8d0134Line 含文字', () => {
    const key = Object.keys(R8D0134)[0]
    expect(r8d0134Line(key)).toContain(r8d0134Of(key)!.text)
  })
})
