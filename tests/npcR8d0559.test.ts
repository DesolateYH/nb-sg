import { describe, it, expect } from 'vitest'
import { R8D0559, r8d0559Of, r8d0559Line, r8d0559Level, isR8D0559, r8d0559Ids } from '../shared/social/npcR8d0559'

describe('NPC 纯真神', () => {
  it('每人都有纯真神记录', () => {
    for (const key of Object.keys(R8D0559)) {
      const v = r8d0559Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0559Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0559)[0]
    const v = r8d0559Of(key)!
    v.text = '污染'
    expect(r8d0559Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0559Of(bad)).toBeNull()
      expect(r8d0559Line(bad)).toBe('')
      expect(r8d0559Level(bad)).toBe(0)
      expect(isR8D0559(bad)).toBe(false)
    }
  })

  it('r8d0559Ids 与表键一致', () => {
    expect(r8d0559Ids()).toEqual(Object.keys(R8D0559))
  })

  it('r8d0559Level / isR8D0559 一致', () => {
    for (const key of Object.keys(R8D0559)) expect(r8d0559Level(key)).toBe(r8d0559Of(key)!.level)
    const hit = Object.keys(R8D0559).find((k) => r8d0559Level(k) >= 4)!
    expect(isR8D0559(hit)).toBe(true)
    expect(isR8D0559('nope')).toBe(false)
  })

  it('r8d0559Line 含文字', () => {
    const key = Object.keys(R8D0559)[0]
    expect(r8d0559Line(key)).toContain(r8d0559Of(key)!.text)
  })
})
