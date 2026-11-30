import { describe, it, expect } from 'vitest'
import { R8D1665, r8d1665Of, r8d1665Line, r8d1665Level, isR8D1665, r8d1665Ids } from '../shared/social/npcR8d1665'

describe('NPC 自信识', () => {
  it('每人都有自信识记录', () => {
    for (const key of Object.keys(R8D1665)) {
      const v = r8d1665Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1665Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1665)[0]
    const v = r8d1665Of(key)!
    v.text = '污染'
    expect(r8d1665Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1665Of(bad)).toBeNull()
      expect(r8d1665Line(bad)).toBe('')
      expect(r8d1665Level(bad)).toBe(0)
      expect(isR8D1665(bad)).toBe(false)
    }
  })

  it('r8d1665Ids 与表键一致', () => {
    expect(r8d1665Ids()).toEqual(Object.keys(R8D1665))
  })

  it('r8d1665Level / isR8D1665 一致', () => {
    for (const key of Object.keys(R8D1665)) expect(r8d1665Level(key)).toBe(r8d1665Of(key)!.level)
    const hit = Object.keys(R8D1665).find((k) => r8d1665Level(k) >= 5)!
    expect(isR8D1665(hit)).toBe(true)
    expect(isR8D1665('nope')).toBe(false)
  })

  it('r8d1665Line 含文字', () => {
    const key = Object.keys(R8D1665)[0]
    expect(r8d1665Line(key)).toContain(r8d1665Of(key)!.text)
  })
})
