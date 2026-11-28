import { describe, it, expect } from 'vitest'
import { R8D0496, r8d0496Of, r8d0496Line, r8d0496Level, isR8D0496, r8d0496Ids } from '../shared/social/npcR8d0496'

describe('NPC 专心气', () => {
  it('每人都有专心气记录', () => {
    for (const key of Object.keys(R8D0496)) {
      const v = r8d0496Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0496Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0496)[0]
    const v = r8d0496Of(key)!
    v.text = '污染'
    expect(r8d0496Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0496Of(bad)).toBeNull()
      expect(r8d0496Line(bad)).toBe('')
      expect(r8d0496Level(bad)).toBe(0)
      expect(isR8D0496(bad)).toBe(false)
    }
  })

  it('r8d0496Ids 与表键一致', () => {
    expect(r8d0496Ids()).toEqual(Object.keys(R8D0496))
  })

  it('r8d0496Level / isR8D0496 一致', () => {
    for (const key of Object.keys(R8D0496)) expect(r8d0496Level(key)).toBe(r8d0496Of(key)!.level)
    const hit = Object.keys(R8D0496).find((k) => r8d0496Level(k) >= 1)!
    expect(isR8D0496(hit)).toBe(true)
    expect(isR8D0496('nope')).toBe(false)
  })

  it('r8d0496Line 含文字', () => {
    const key = Object.keys(R8D0496)[0]
    expect(r8d0496Line(key)).toContain(r8d0496Of(key)!.text)
  })
})
