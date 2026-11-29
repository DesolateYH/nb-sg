import { describe, it, expect } from 'vitest'
import { R8D0872, r8d0872Of, r8d0872Line, r8d0872Level, isR8D0872, r8d0872Ids } from '../shared/social/npcR8d0872'

describe('NPC 豪爽胆', () => {
  it('每人都有豪爽胆记录', () => {
    for (const key of Object.keys(R8D0872)) {
      const v = r8d0872Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0872Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0872)[0]
    const v = r8d0872Of(key)!
    v.text = '污染'
    expect(r8d0872Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0872Of(bad)).toBeNull()
      expect(r8d0872Line(bad)).toBe('')
      expect(r8d0872Level(bad)).toBe(0)
      expect(isR8D0872(bad)).toBe(false)
    }
  })

  it('r8d0872Ids 与表键一致', () => {
    expect(r8d0872Ids()).toEqual(Object.keys(R8D0872))
  })

  it('r8d0872Level / isR8D0872 一致', () => {
    for (const key of Object.keys(R8D0872)) expect(r8d0872Level(key)).toBe(r8d0872Of(key)!.level)
    const hit = Object.keys(R8D0872).find((k) => r8d0872Level(k) >= 2)!
    expect(isR8D0872(hit)).toBe(true)
    expect(isR8D0872('nope')).toBe(false)
  })

  it('r8d0872Line 含文字', () => {
    const key = Object.keys(R8D0872)[0]
    expect(r8d0872Line(key)).toContain(r8d0872Of(key)!.text)
  })
})
