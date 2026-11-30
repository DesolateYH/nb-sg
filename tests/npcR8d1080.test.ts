import { describe, it, expect } from 'vitest'
import { R8D1080, r8d1080Of, r8d1080Line, r8d1080Level, isR8D1080, r8d1080Ids } from '../shared/social/npcR8d1080'

describe('NPC 温柔志', () => {
  it('每人都有温柔志记录', () => {
    for (const key of Object.keys(R8D1080)) {
      const v = r8d1080Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1080Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1080)[0]
    const v = r8d1080Of(key)!
    v.text = '污染'
    expect(r8d1080Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1080Of(bad)).toBeNull()
      expect(r8d1080Line(bad)).toBe('')
      expect(r8d1080Level(bad)).toBe(0)
      expect(isR8D1080(bad)).toBe(false)
    }
  })

  it('r8d1080Ids 与表键一致', () => {
    expect(r8d1080Ids()).toEqual(Object.keys(R8D1080))
  })

  it('r8d1080Level / isR8D1080 一致', () => {
    for (const key of Object.keys(R8D1080)) expect(r8d1080Level(key)).toBe(r8d1080Of(key)!.level)
    const hit = Object.keys(R8D1080).find((k) => r8d1080Level(k) >= 5)!
    expect(isR8D1080(hit)).toBe(true)
    expect(isR8D1080('nope')).toBe(false)
  })

  it('r8d1080Line 含文字', () => {
    const key = Object.keys(R8D1080)[0]
    expect(r8d1080Line(key)).toContain(r8d1080Of(key)!.text)
  })
})
