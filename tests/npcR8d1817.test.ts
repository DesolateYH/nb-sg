import { describe, it, expect } from 'vitest'
import { R8D1817, r8d1817Of, r8d1817Line, r8d1817Level, isR8D1817, r8d1817Ids } from '../shared/social/npcR8d1817'

describe('NPC 执着格', () => {
  it('每人都有执着格记录', () => {
    for (const key of Object.keys(R8D1817)) {
      const v = r8d1817Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1817Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1817)[0]
    const v = r8d1817Of(key)!
    v.text = '污染'
    expect(r8d1817Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1817Of(bad)).toBeNull()
      expect(r8d1817Line(bad)).toBe('')
      expect(r8d1817Level(bad)).toBe(0)
      expect(isR8D1817(bad)).toBe(false)
    }
  })

  it('r8d1817Ids 与表键一致', () => {
    expect(r8d1817Ids()).toEqual(Object.keys(R8D1817))
  })

  it('r8d1817Level / isR8D1817 一致', () => {
    for (const key of Object.keys(R8D1817)) expect(r8d1817Level(key)).toBe(r8d1817Of(key)!.level)
    const hit = Object.keys(R8D1817).find((k) => r8d1817Level(k) >= 2)!
    expect(isR8D1817(hit)).toBe(true)
    expect(isR8D1817('nope')).toBe(false)
  })

  it('r8d1817Line 含文字', () => {
    const key = Object.keys(R8D1817)[0]
    expect(r8d1817Line(key)).toContain(r8d1817Of(key)!.text)
  })
})
