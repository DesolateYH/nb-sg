import { describe, it, expect } from 'vitest'
import { R8D0709, r8d0709Of, r8d0709Line, r8d0709Level, isR8D0709, r8d0709Ids } from '../shared/social/npcR8d0709'

describe('NPC 沉着骨', () => {
  it('每人都有沉着骨记录', () => {
    for (const key of Object.keys(R8D0709)) {
      const v = r8d0709Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0709Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0709)[0]
    const v = r8d0709Of(key)!
    v.text = '污染'
    expect(r8d0709Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0709Of(bad)).toBeNull()
      expect(r8d0709Line(bad)).toBe('')
      expect(r8d0709Level(bad)).toBe(0)
      expect(isR8D0709(bad)).toBe(false)
    }
  })

  it('r8d0709Ids 与表键一致', () => {
    expect(r8d0709Ids()).toEqual(Object.keys(R8D0709))
  })

  it('r8d0709Level / isR8D0709 一致', () => {
    for (const key of Object.keys(R8D0709)) expect(r8d0709Level(key)).toBe(r8d0709Of(key)!.level)
    const hit = Object.keys(R8D0709).find((k) => r8d0709Level(k) >= 4)!
    expect(isR8D0709(hit)).toBe(true)
    expect(isR8D0709('nope')).toBe(false)
  })

  it('r8d0709Line 含文字', () => {
    const key = Object.keys(R8D0709)[0]
    expect(r8d0709Line(key)).toContain(r8d0709Of(key)!.text)
  })
})
