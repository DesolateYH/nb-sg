import { describe, it, expect } from 'vitest'
import { R8D0398, r8d0398Of, r8d0398Line, r8d0398Level, isR8D0398, r8d0398Ids } from '../shared/social/npcR8d0398'

describe('NPC 毅力心', () => {
  it('每人都有毅力心记录', () => {
    for (const key of Object.keys(R8D0398)) {
      const v = r8d0398Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0398Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0398)[0]
    const v = r8d0398Of(key)!
    v.text = '污染'
    expect(r8d0398Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0398Of(bad)).toBeNull()
      expect(r8d0398Line(bad)).toBe('')
      expect(r8d0398Level(bad)).toBe(0)
      expect(isR8D0398(bad)).toBe(false)
    }
  })

  it('r8d0398Ids 与表键一致', () => {
    expect(r8d0398Ids()).toEqual(Object.keys(R8D0398))
  })

  it('r8d0398Level / isR8D0398 一致', () => {
    for (const key of Object.keys(R8D0398)) expect(r8d0398Level(key)).toBe(r8d0398Of(key)!.level)
    const hit = Object.keys(R8D0398).find((k) => r8d0398Level(k) >= 3)!
    expect(isR8D0398(hit)).toBe(true)
    expect(isR8D0398('nope')).toBe(false)
  })

  it('r8d0398Line 含文字', () => {
    const key = Object.keys(R8D0398)[0]
    expect(r8d0398Line(key)).toContain(r8d0398Of(key)!.text)
  })
})
