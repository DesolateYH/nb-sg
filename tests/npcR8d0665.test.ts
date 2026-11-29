import { describe, it, expect } from 'vitest'
import { R8D0665, r8d0665Of, r8d0665Line, r8d0665Level, isR8D0665, r8d0665Ids } from '../shared/social/npcR8d0665'

describe('NPC 自信韵', () => {
  it('每人都有自信韵记录', () => {
    for (const key of Object.keys(R8D0665)) {
      const v = r8d0665Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0665Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0665)[0]
    const v = r8d0665Of(key)!
    v.text = '污染'
    expect(r8d0665Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0665Of(bad)).toBeNull()
      expect(r8d0665Line(bad)).toBe('')
      expect(r8d0665Level(bad)).toBe(0)
      expect(isR8D0665(bad)).toBe(false)
    }
  })

  it('r8d0665Ids 与表键一致', () => {
    expect(r8d0665Ids()).toEqual(Object.keys(R8D0665))
  })

  it('r8d0665Level / isR8D0665 一致', () => {
    for (const key of Object.keys(R8D0665)) expect(r8d0665Level(key)).toBe(r8d0665Of(key)!.level)
    const hit = Object.keys(R8D0665).find((k) => r8d0665Level(k) >= 5)!
    expect(isR8D0665(hit)).toBe(true)
    expect(isR8D0665('nope')).toBe(false)
  })

  it('r8d0665Line 含文字', () => {
    const key = Object.keys(R8D0665)[0]
    expect(r8d0665Line(key)).toContain(r8d0665Of(key)!.text)
  })
})
