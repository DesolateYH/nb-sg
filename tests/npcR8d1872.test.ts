import { describe, it, expect } from 'vitest'
import { R8D1872, r8d1872Of, r8d1872Line, r8d1872Level, isR8D1872, r8d1872Ids } from '../shared/social/npcR8d1872'

describe('NPC 豪爽格', () => {
  it('每人都有豪爽格记录', () => {
    for (const key of Object.keys(R8D1872)) {
      const v = r8d1872Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1872Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1872)[0]
    const v = r8d1872Of(key)!
    v.text = '污染'
    expect(r8d1872Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1872Of(bad)).toBeNull()
      expect(r8d1872Line(bad)).toBe('')
      expect(r8d1872Level(bad)).toBe(0)
      expect(isR8D1872(bad)).toBe(false)
    }
  })

  it('r8d1872Ids 与表键一致', () => {
    expect(r8d1872Ids()).toEqual(Object.keys(R8D1872))
  })

  it('r8d1872Level / isR8D1872 一致', () => {
    for (const key of Object.keys(R8D1872)) expect(r8d1872Level(key)).toBe(r8d1872Of(key)!.level)
    const hit = Object.keys(R8D1872).find((k) => r8d1872Level(k) >= 2)!
    expect(isR8D1872(hit)).toBe(true)
    expect(isR8D1872('nope')).toBe(false)
  })

  it('r8d1872Line 含文字', () => {
    const key = Object.keys(R8D1872)[0]
    expect(r8d1872Line(key)).toContain(r8d1872Of(key)!.text)
  })
})
