import { describe, it, expect } from 'vitest'
import { R8D0039, r8d0039Of, r8d0039Line, r8d0039Level, isR8D0039, r8d0039Ids } from '../shared/social/npcR8d0039'

describe('NPC 温和度', () => {
  it('每人都有温和度记录', () => {
    for (const key of Object.keys(R8D0039)) {
      const v = r8d0039Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0039Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0039)[0]
    const v = r8d0039Of(key)!
    v.text = '污染'
    expect(r8d0039Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0039Of(bad)).toBeNull()
      expect(r8d0039Line(bad)).toBe('')
      expect(r8d0039Level(bad)).toBe(0)
      expect(isR8D0039(bad)).toBe(false)
    }
  })

  it('r8d0039Ids 与表键一致', () => {
    expect(r8d0039Ids()).toEqual(Object.keys(R8D0039))
  })

  it('r8d0039Level / isR8D0039 一致', () => {
    for (const key of Object.keys(R8D0039)) expect(r8d0039Level(key)).toBe(r8d0039Of(key)!.level)
    const hit = Object.keys(R8D0039).find((k) => r8d0039Level(k) >= 4)!
    expect(isR8D0039(hit)).toBe(true)
    expect(isR8D0039('nope')).toBe(false)
  })

  it('r8d0039Line 含文字', () => {
    const key = Object.keys(R8D0039)[0]
    expect(r8d0039Line(key)).toContain(r8d0039Of(key)!.text)
  })
})
