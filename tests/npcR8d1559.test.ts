import { describe, it, expect } from 'vitest'
import { R8D1559, r8d1559Of, r8d1559Line, r8d1559Level, isR8D1559, r8d1559Ids } from '../shared/social/npcR8d1559'

describe('NPC 纯真见', () => {
  it('每人都有纯真见记录', () => {
    for (const key of Object.keys(R8D1559)) {
      const v = r8d1559Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1559Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1559)[0]
    const v = r8d1559Of(key)!
    v.text = '污染'
    expect(r8d1559Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1559Of(bad)).toBeNull()
      expect(r8d1559Line(bad)).toBe('')
      expect(r8d1559Level(bad)).toBe(0)
      expect(isR8D1559(bad)).toBe(false)
    }
  })

  it('r8d1559Ids 与表键一致', () => {
    expect(r8d1559Ids()).toEqual(Object.keys(R8D1559))
  })

  it('r8d1559Level / isR8D1559 一致', () => {
    for (const key of Object.keys(R8D1559)) expect(r8d1559Level(key)).toBe(r8d1559Of(key)!.level)
    const hit = Object.keys(R8D1559).find((k) => r8d1559Level(k) >= 4)!
    expect(isR8D1559(hit)).toBe(true)
    expect(isR8D1559('nope')).toBe(false)
  })

  it('r8d1559Line 含文字', () => {
    const key = Object.keys(R8D1559)[0]
    expect(r8d1559Line(key)).toContain(r8d1559Of(key)!.text)
  })
})
