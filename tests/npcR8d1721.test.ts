import { describe, it, expect } from 'vitest'
import { R8D1721, r8d1721Of, r8d1721Line, r8d1721Level, isR8D1721, r8d1721Ids } from '../shared/social/npcR8d1721'

describe('NPC 认真品', () => {
  it('每人都有认真品记录', () => {
    for (const key of Object.keys(R8D1721)) {
      const v = r8d1721Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1721Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1721)[0]
    const v = r8d1721Of(key)!
    v.text = '污染'
    expect(r8d1721Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1721Of(bad)).toBeNull()
      expect(r8d1721Line(bad)).toBe('')
      expect(r8d1721Level(bad)).toBe(0)
      expect(isR8D1721(bad)).toBe(false)
    }
  })

  it('r8d1721Ids 与表键一致', () => {
    expect(r8d1721Ids()).toEqual(Object.keys(R8D1721))
  })

  it('r8d1721Level / isR8D1721 一致', () => {
    for (const key of Object.keys(R8D1721)) expect(r8d1721Level(key)).toBe(r8d1721Of(key)!.level)
    const hit = Object.keys(R8D1721).find((k) => r8d1721Level(k) >= 1)!
    expect(isR8D1721(hit)).toBe(true)
    expect(isR8D1721('nope')).toBe(false)
  })

  it('r8d1721Line 含文字', () => {
    const key = Object.keys(R8D1721)[0]
    expect(r8d1721Line(key)).toContain(r8d1721Of(key)!.text)
  })
})
