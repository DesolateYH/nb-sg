import { describe, it, expect } from 'vitest'
import { R8D0517, r8d0517Of, r8d0517Line, r8d0517Level, isR8D0517, r8d0517Ids } from '../shared/social/npcR8d0517'

describe('NPC 执着神', () => {
  it('每人都有执着神记录', () => {
    for (const key of Object.keys(R8D0517)) {
      const v = r8d0517Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0517Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0517)[0]
    const v = r8d0517Of(key)!
    v.text = '污染'
    expect(r8d0517Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0517Of(bad)).toBeNull()
      expect(r8d0517Line(bad)).toBe('')
      expect(r8d0517Level(bad)).toBe(0)
      expect(isR8D0517(bad)).toBe(false)
    }
  })

  it('r8d0517Ids 与表键一致', () => {
    expect(r8d0517Ids()).toEqual(Object.keys(R8D0517))
  })

  it('r8d0517Level / isR8D0517 一致', () => {
    for (const key of Object.keys(R8D0517)) expect(r8d0517Level(key)).toBe(r8d0517Of(key)!.level)
    const hit = Object.keys(R8D0517).find((k) => r8d0517Level(k) >= 2)!
    expect(isR8D0517(hit)).toBe(true)
    expect(isR8D0517('nope')).toBe(false)
  })

  it('r8d0517Line 含文字', () => {
    const key = Object.keys(R8D0517)[0]
    expect(r8d0517Line(key)).toContain(r8d0517Of(key)!.text)
  })
})
