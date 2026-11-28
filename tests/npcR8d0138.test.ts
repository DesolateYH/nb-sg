import { describe, it, expect } from 'vitest'
import { R8D0138, r8d0138Of, r8d0138Line, r8d0138Level, isR8D0138, r8d0138Ids } from '../shared/social/npcR8d0138'

describe('NPC 和善感', () => {
  it('每人都有和善感记录', () => {
    for (const key of Object.keys(R8D0138)) {
      const v = r8d0138Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0138Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0138)[0]
    const v = r8d0138Of(key)!
    v.text = '污染'
    expect(r8d0138Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0138Of(bad)).toBeNull()
      expect(r8d0138Line(bad)).toBe('')
      expect(r8d0138Level(bad)).toBe(0)
      expect(isR8D0138(bad)).toBe(false)
    }
  })

  it('r8d0138Ids 与表键一致', () => {
    expect(r8d0138Ids()).toEqual(Object.keys(R8D0138))
  })

  it('r8d0138Level / isR8D0138 一致', () => {
    for (const key of Object.keys(R8D0138)) expect(r8d0138Level(key)).toBe(r8d0138Of(key)!.level)
    const hit = Object.keys(R8D0138).find((k) => r8d0138Level(k) >= 3)!
    expect(isR8D0138(hit)).toBe(true)
    expect(isR8D0138('nope')).toBe(false)
  })

  it('r8d0138Line 含文字', () => {
    const key = Object.keys(R8D0138)[0]
    expect(r8d0138Line(key)).toContain(r8d0138Of(key)!.text)
  })
})
