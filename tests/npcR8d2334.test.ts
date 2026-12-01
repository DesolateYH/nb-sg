import { describe, it, expect } from 'vitest'
import { R8D2334, r8d2334Of, r8d2334Line, r8d2334Level, isR8D2334, r8d2334Ids } from '../shared/social/npcR8d2334'

describe('NPC 乐观魂', () => {
  it('每人都有乐观魂记录', () => {
    for (const key of Object.keys(R8D2334)) {
      const v = r8d2334Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2334Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2334)[0]
    const v = r8d2334Of(key)!
    v.text = '污染'
    expect(r8d2334Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2334Of(bad)).toBeNull()
      expect(r8d2334Line(bad)).toBe('')
      expect(r8d2334Level(bad)).toBe(0)
      expect(isR8D2334(bad)).toBe(false)
    }
  })

  it('r8d2334Ids 与表键一致', () => {
    expect(r8d2334Ids()).toEqual(Object.keys(R8D2334))
  })

  it('r8d2334Level / isR8D2334 一致', () => {
    for (const key of Object.keys(R8D2334)) expect(r8d2334Level(key)).toBe(r8d2334Of(key)!.level)
    const hit = Object.keys(R8D2334).find((k) => r8d2334Level(k) >= 4)!
    expect(isR8D2334(hit)).toBe(true)
    expect(isR8D2334('nope')).toBe(false)
  })

  it('r8d2334Line 含文字', () => {
    const key = Object.keys(R8D2334)[0]
    expect(r8d2334Line(key)).toContain(r8d2334Of(key)!.text)
  })
})
