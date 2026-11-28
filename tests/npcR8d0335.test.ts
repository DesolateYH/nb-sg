import { describe, it, expect } from 'vitest'
import { R8D0335, r8d0335Of, r8d0335Line, r8d0335Level, isR8D0335, r8d0335Ids } from '../shared/social/npcR8d0335'

describe('NPC 豁达心', () => {
  it('每人都有豁达心记录', () => {
    for (const key of Object.keys(R8D0335)) {
      const v = r8d0335Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0335Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0335)[0]
    const v = r8d0335Of(key)!
    v.text = '污染'
    expect(r8d0335Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0335Of(bad)).toBeNull()
      expect(r8d0335Line(bad)).toBe('')
      expect(r8d0335Level(bad)).toBe(0)
      expect(isR8D0335(bad)).toBe(false)
    }
  })

  it('r8d0335Ids 与表键一致', () => {
    expect(r8d0335Ids()).toEqual(Object.keys(R8D0335))
  })

  it('r8d0335Level / isR8D0335 一致', () => {
    for (const key of Object.keys(R8D0335)) expect(r8d0335Level(key)).toBe(r8d0335Of(key)!.level)
    const hit = Object.keys(R8D0335).find((k) => r8d0335Level(k) >= 5)!
    expect(isR8D0335(hit)).toBe(true)
    expect(isR8D0335('nope')).toBe(false)
  })

  it('r8d0335Line 含文字', () => {
    const key = Object.keys(R8D0335)[0]
    expect(r8d0335Line(key)).toContain(r8d0335Of(key)!.text)
  })
})
