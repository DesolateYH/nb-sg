import { describe, it, expect } from 'vitest'
import { R8D2546, r8d2546Of, r8d2546Line, r8d2546Level, isR8D2546, r8d2546Ids } from '../shared/social/npcR8d2546'

describe('NPC 机警锐', () => {
  it('每人都有机警锐记录', () => {
    for (const key of Object.keys(R8D2546)) {
      const v = r8d2546Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2546Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2546)[0]
    const v = r8d2546Of(key)!
    v.text = '污染'
    expect(r8d2546Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2546Of(bad)).toBeNull()
      expect(r8d2546Line(bad)).toBe('')
      expect(r8d2546Level(bad)).toBe(0)
      expect(isR8D2546(bad)).toBe(false)
    }
  })

  it('r8d2546Ids 与表键一致', () => {
    expect(r8d2546Ids()).toEqual(Object.keys(R8D2546))
  })

  it('r8d2546Level / isR8D2546 一致', () => {
    for (const key of Object.keys(R8D2546)) expect(r8d2546Level(key)).toBe(r8d2546Of(key)!.level)
    const hit = Object.keys(R8D2546).find((k) => r8d2546Level(k) >= 1)!
    expect(isR8D2546(hit)).toBe(true)
    expect(isR8D2546('nope')).toBe(false)
  })

  it('r8d2546Line 含文字', () => {
    const key = Object.keys(R8D2546)[0]
    expect(r8d2546Line(key)).toContain(r8d2546Of(key)!.text)
  })
})
