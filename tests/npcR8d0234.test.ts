import { describe, it, expect } from 'vitest'
import { R8D0234, r8d0234Of, r8d0234Line, r8d0234Level, isR8D0234, r8d0234Ids } from '../shared/social/npcR8d0234'

describe('NPC 乐观性', () => {
  it('每人都有乐观性记录', () => {
    for (const key of Object.keys(R8D0234)) {
      const v = r8d0234Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0234Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0234)[0]
    const v = r8d0234Of(key)!
    v.text = '污染'
    expect(r8d0234Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0234Of(bad)).toBeNull()
      expect(r8d0234Line(bad)).toBe('')
      expect(r8d0234Level(bad)).toBe(0)
      expect(isR8D0234(bad)).toBe(false)
    }
  })

  it('r8d0234Ids 与表键一致', () => {
    expect(r8d0234Ids()).toEqual(Object.keys(R8D0234))
  })

  it('r8d0234Level / isR8D0234 一致', () => {
    for (const key of Object.keys(R8D0234)) expect(r8d0234Level(key)).toBe(r8d0234Of(key)!.level)
    const hit = Object.keys(R8D0234).find((k) => r8d0234Level(k) >= 4)!
    expect(isR8D0234(hit)).toBe(true)
    expect(isR8D0234('nope')).toBe(false)
  })

  it('r8d0234Line 含文字', () => {
    const key = Object.keys(R8D0234)[0]
    expect(r8d0234Line(key)).toContain(r8d0234Of(key)!.text)
  })
})
