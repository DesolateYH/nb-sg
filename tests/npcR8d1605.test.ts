import { describe, it, expect } from 'vitest'
import { R8D1605, r8d1605Of, r8d1605Line, r8d1605Level, isR8D1605, r8d1605Ids } from '../shared/social/npcR8d1605'

describe('NPC 敏锐识', () => {
  it('每人都有敏锐识记录', () => {
    for (const key of Object.keys(R8D1605)) {
      const v = r8d1605Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1605Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1605)[0]
    const v = r8d1605Of(key)!
    v.text = '污染'
    expect(r8d1605Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1605Of(bad)).toBeNull()
      expect(r8d1605Line(bad)).toBe('')
      expect(r8d1605Level(bad)).toBe(0)
      expect(isR8D1605(bad)).toBe(false)
    }
  })

  it('r8d1605Ids 与表键一致', () => {
    expect(r8d1605Ids()).toEqual(Object.keys(R8D1605))
  })

  it('r8d1605Level / isR8D1605 一致', () => {
    for (const key of Object.keys(R8D1605)) expect(r8d1605Level(key)).toBe(r8d1605Of(key)!.level)
    const hit = Object.keys(R8D1605).find((k) => r8d1605Level(k) >= 5)!
    expect(isR8D1605(hit)).toBe(true)
    expect(isR8D1605('nope')).toBe(false)
  })

  it('r8d1605Line 含文字', () => {
    const key = Object.keys(R8D1605)[0]
    expect(r8d1605Line(key)).toContain(r8d1605Of(key)!.text)
  })
})
