import { describe, it, expect } from 'vitest'
import { R8D0385, r8d0385Of, r8d0385Line, r8d0385Level, isR8D0385, r8d0385Ids } from '../shared/social/npcR8d0385'

describe('NPC 节俭心', () => {
  it('每人都有节俭心记录', () => {
    for (const key of Object.keys(R8D0385)) {
      const v = r8d0385Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0385Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0385)[0]
    const v = r8d0385Of(key)!
    v.text = '污染'
    expect(r8d0385Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0385Of(bad)).toBeNull()
      expect(r8d0385Line(bad)).toBe('')
      expect(r8d0385Level(bad)).toBe(0)
      expect(isR8D0385(bad)).toBe(false)
    }
  })

  it('r8d0385Ids 与表键一致', () => {
    expect(r8d0385Ids()).toEqual(Object.keys(R8D0385))
  })

  it('r8d0385Level / isR8D0385 一致', () => {
    for (const key of Object.keys(R8D0385)) expect(r8d0385Level(key)).toBe(r8d0385Of(key)!.level)
    const hit = Object.keys(R8D0385).find((k) => r8d0385Level(k) >= 5)!
    expect(isR8D0385(hit)).toBe(true)
    expect(isR8D0385('nope')).toBe(false)
  })

  it('r8d0385Line 含文字', () => {
    const key = Object.keys(R8D0385)[0]
    expect(r8d0385Line(key)).toContain(r8d0385Of(key)!.text)
  })
})
