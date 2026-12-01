import { describe, it, expect } from 'vitest'
import { R8D2709, r8d2709Of, r8d2709Line, r8d2709Level, isR8D2709, r8d2709Ids } from '../shared/social/npcR8d2709'

describe('NPC 沉着朗', () => {
  it('每人都有沉着朗记录', () => {
    for (const key of Object.keys(R8D2709)) {
      const v = r8d2709Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2709Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2709)[0]
    const v = r8d2709Of(key)!
    v.text = '污染'
    expect(r8d2709Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2709Of(bad)).toBeNull()
      expect(r8d2709Line(bad)).toBe('')
      expect(r8d2709Level(bad)).toBe(0)
      expect(isR8D2709(bad)).toBe(false)
    }
  })

  it('r8d2709Ids 与表键一致', () => {
    expect(r8d2709Ids()).toEqual(Object.keys(R8D2709))
  })

  it('r8d2709Level / isR8D2709 一致', () => {
    for (const key of Object.keys(R8D2709)) expect(r8d2709Level(key)).toBe(r8d2709Of(key)!.level)
    const hit = Object.keys(R8D2709).find((k) => r8d2709Level(k) >= 4)!
    expect(isR8D2709(hit)).toBe(true)
    expect(isR8D2709('nope')).toBe(false)
  })

  it('r8d2709Line 含文字', () => {
    const key = Object.keys(R8D2709)[0]
    expect(r8d2709Line(key)).toContain(r8d2709Of(key)!.text)
  })
})
