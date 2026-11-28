import { describe, it, expect } from 'vitest'
import { R8D0345, r8d0345Of, r8d0345Line, r8d0345Level, isR8D0345, r8d0345Ids } from '../shared/social/npcR8d0345'

describe('NPC 警觉心', () => {
  it('每人都有警觉心记录', () => {
    for (const key of Object.keys(R8D0345)) {
      const v = r8d0345Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0345Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0345)[0]
    const v = r8d0345Of(key)!
    v.text = '污染'
    expect(r8d0345Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0345Of(bad)).toBeNull()
      expect(r8d0345Line(bad)).toBe('')
      expect(r8d0345Level(bad)).toBe(0)
      expect(isR8D0345(bad)).toBe(false)
    }
  })

  it('r8d0345Ids 与表键一致', () => {
    expect(r8d0345Ids()).toEqual(Object.keys(R8D0345))
  })

  it('r8d0345Level / isR8D0345 一致', () => {
    for (const key of Object.keys(R8D0345)) expect(r8d0345Level(key)).toBe(r8d0345Of(key)!.level)
    const hit = Object.keys(R8D0345).find((k) => r8d0345Level(k) >= 5)!
    expect(isR8D0345(hit)).toBe(true)
    expect(isR8D0345('nope')).toBe(false)
  })

  it('r8d0345Line 含文字', () => {
    const key = Object.keys(R8D0345)[0]
    expect(r8d0345Line(key)).toContain(r8d0345Of(key)!.text)
  })
})
