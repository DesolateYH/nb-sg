import { describe, it, expect } from 'vitest'
import { R8D1709, r8d1709Of, r8d1709Line, r8d1709Level, isR8D1709, r8d1709Ids } from '../shared/social/npcR8d1709'

describe('NPC 沉着品', () => {
  it('每人都有沉着品记录', () => {
    for (const key of Object.keys(R8D1709)) {
      const v = r8d1709Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1709Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1709)[0]
    const v = r8d1709Of(key)!
    v.text = '污染'
    expect(r8d1709Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1709Of(bad)).toBeNull()
      expect(r8d1709Line(bad)).toBe('')
      expect(r8d1709Level(bad)).toBe(0)
      expect(isR8D1709(bad)).toBe(false)
    }
  })

  it('r8d1709Ids 与表键一致', () => {
    expect(r8d1709Ids()).toEqual(Object.keys(R8D1709))
  })

  it('r8d1709Level / isR8D1709 一致', () => {
    for (const key of Object.keys(R8D1709)) expect(r8d1709Level(key)).toBe(r8d1709Of(key)!.level)
    const hit = Object.keys(R8D1709).find((k) => r8d1709Level(k) >= 4)!
    expect(isR8D1709(hit)).toBe(true)
    expect(isR8D1709('nope')).toBe(false)
  })

  it('r8d1709Line 含文字', () => {
    const key = Object.keys(R8D1709)[0]
    expect(r8d1709Line(key)).toContain(r8d1709Of(key)!.text)
  })
})
