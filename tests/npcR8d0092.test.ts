import { describe, it, expect } from 'vitest'
import { R8D0092, r8d0092Of, r8d0092Line, r8d0092Level, isR8D0092, r8d0092Ids } from '../shared/social/npcR8d0092'

describe('NPC 担当度', () => {
  it('每人都有担当度记录', () => {
    for (const key of Object.keys(R8D0092)) {
      const v = r8d0092Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0092Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0092)[0]
    const v = r8d0092Of(key)!
    v.text = '污染'
    expect(r8d0092Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0092Of(bad)).toBeNull()
      expect(r8d0092Line(bad)).toBe('')
      expect(r8d0092Level(bad)).toBe(0)
      expect(isR8D0092(bad)).toBe(false)
    }
  })

  it('r8d0092Ids 与表键一致', () => {
    expect(r8d0092Ids()).toEqual(Object.keys(R8D0092))
  })

  it('r8d0092Level / isR8D0092 一致', () => {
    for (const key of Object.keys(R8D0092)) expect(r8d0092Level(key)).toBe(r8d0092Of(key)!.level)
    const hit = Object.keys(R8D0092).find((k) => r8d0092Level(k) >= 2)!
    expect(isR8D0092(hit)).toBe(true)
    expect(isR8D0092('nope')).toBe(false)
  })

  it('r8d0092Line 含文字', () => {
    const key = Object.keys(R8D0092)[0]
    expect(r8d0092Line(key)).toContain(r8d0092Of(key)!.text)
  })
})
