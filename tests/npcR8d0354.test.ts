import { describe, it, expect } from 'vitest'
import { R8D0354, r8d0354Of, r8d0354Line, r8d0354Level, isR8D0354, r8d0354Ids } from '../shared/social/npcR8d0354'

describe('NPC 仗义心', () => {
  it('每人都有仗义心记录', () => {
    for (const key of Object.keys(R8D0354)) {
      const v = r8d0354Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0354Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0354)[0]
    const v = r8d0354Of(key)!
    v.text = '污染'
    expect(r8d0354Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0354Of(bad)).toBeNull()
      expect(r8d0354Line(bad)).toBe('')
      expect(r8d0354Level(bad)).toBe(0)
      expect(isR8D0354(bad)).toBe(false)
    }
  })

  it('r8d0354Ids 与表键一致', () => {
    expect(r8d0354Ids()).toEqual(Object.keys(R8D0354))
  })

  it('r8d0354Level / isR8D0354 一致', () => {
    for (const key of Object.keys(R8D0354)) expect(r8d0354Level(key)).toBe(r8d0354Of(key)!.level)
    const hit = Object.keys(R8D0354).find((k) => r8d0354Level(k) >= 4)!
    expect(isR8D0354(hit)).toBe(true)
    expect(isR8D0354('nope')).toBe(false)
  })

  it('r8d0354Line 含文字', () => {
    const key = Object.keys(R8D0354)[0]
    expect(r8d0354Line(key)).toContain(r8d0354Of(key)!.text)
  })
})
