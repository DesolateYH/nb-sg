import { describe, it, expect } from 'vitest'
import { R8D0171, r8d0171Of, r8d0171Line, r8d0171Level, isR8D0171, r8d0171Ids } from '../shared/social/npcR8d0171'

describe('NPC 大胆感', () => {
  it('每人都有大胆感记录', () => {
    for (const key of Object.keys(R8D0171)) {
      const v = r8d0171Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0171Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0171)[0]
    const v = r8d0171Of(key)!
    v.text = '污染'
    expect(r8d0171Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0171Of(bad)).toBeNull()
      expect(r8d0171Line(bad)).toBe('')
      expect(r8d0171Level(bad)).toBe(0)
      expect(isR8D0171(bad)).toBe(false)
    }
  })

  it('r8d0171Ids 与表键一致', () => {
    expect(r8d0171Ids()).toEqual(Object.keys(R8D0171))
  })

  it('r8d0171Level / isR8D0171 一致', () => {
    for (const key of Object.keys(R8D0171)) expect(r8d0171Level(key)).toBe(r8d0171Of(key)!.level)
    const hit = Object.keys(R8D0171).find((k) => r8d0171Level(k) >= 1)!
    expect(isR8D0171(hit)).toBe(true)
    expect(isR8D0171('nope')).toBe(false)
  })

  it('r8d0171Line 含文字', () => {
    const key = Object.keys(R8D0171)[0]
    expect(r8d0171Line(key)).toContain(r8d0171Of(key)!.text)
  })
})
