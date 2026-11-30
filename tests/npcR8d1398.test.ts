import { describe, it, expect } from 'vitest'
import { R8D1398, r8d1398Of, r8d1398Line, r8d1398Level, isR8D1398, r8d1398Ids } from '../shared/social/npcR8d1398'

describe('NPC 毅力念', () => {
  it('每人都有毅力念记录', () => {
    for (const key of Object.keys(R8D1398)) {
      const v = r8d1398Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1398Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1398)[0]
    const v = r8d1398Of(key)!
    v.text = '污染'
    expect(r8d1398Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1398Of(bad)).toBeNull()
      expect(r8d1398Line(bad)).toBe('')
      expect(r8d1398Level(bad)).toBe(0)
      expect(isR8D1398(bad)).toBe(false)
    }
  })

  it('r8d1398Ids 与表键一致', () => {
    expect(r8d1398Ids()).toEqual(Object.keys(R8D1398))
  })

  it('r8d1398Level / isR8D1398 一致', () => {
    for (const key of Object.keys(R8D1398)) expect(r8d1398Level(key)).toBe(r8d1398Of(key)!.level)
    const hit = Object.keys(R8D1398).find((k) => r8d1398Level(k) >= 3)!
    expect(isR8D1398(hit)).toBe(true)
    expect(isR8D1398('nope')).toBe(false)
  })

  it('r8d1398Line 含文字', () => {
    const key = Object.keys(R8D1398)[0]
    expect(r8d1398Line(key)).toContain(r8d1398Of(key)!.text)
  })
})
