import { describe, it, expect } from 'vitest'
import { R8D2559, r8d2559Of, r8d2559Line, r8d2559Level, isR8D2559, r8d2559Ids } from '../shared/social/npcR8d2559'

describe('NPC 纯真锐', () => {
  it('每人都有纯真锐记录', () => {
    for (const key of Object.keys(R8D2559)) {
      const v = r8d2559Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2559Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2559)[0]
    const v = r8d2559Of(key)!
    v.text = '污染'
    expect(r8d2559Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2559Of(bad)).toBeNull()
      expect(r8d2559Line(bad)).toBe('')
      expect(r8d2559Level(bad)).toBe(0)
      expect(isR8D2559(bad)).toBe(false)
    }
  })

  it('r8d2559Ids 与表键一致', () => {
    expect(r8d2559Ids()).toEqual(Object.keys(R8D2559))
  })

  it('r8d2559Level / isR8D2559 一致', () => {
    for (const key of Object.keys(R8D2559)) expect(r8d2559Level(key)).toBe(r8d2559Of(key)!.level)
    const hit = Object.keys(R8D2559).find((k) => r8d2559Level(k) >= 4)!
    expect(isR8D2559(hit)).toBe(true)
    expect(isR8D2559('nope')).toBe(false)
  })

  it('r8d2559Line 含文字', () => {
    const key = Object.keys(R8D2559)[0]
    expect(r8d2559Line(key)).toContain(r8d2559Of(key)!.text)
  })
})
