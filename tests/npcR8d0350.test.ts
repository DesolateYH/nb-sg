import { describe, it, expect } from 'vitest'
import { R8D0350, r8d0350Of, r8d0350Line, r8d0350Level, isR8D0350, r8d0350Ids } from '../shared/social/npcR8d0350'

describe('NPC 世故心', () => {
  it('每人都有世故心记录', () => {
    for (const key of Object.keys(R8D0350)) {
      const v = r8d0350Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0350Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0350)[0]
    const v = r8d0350Of(key)!
    v.text = '污染'
    expect(r8d0350Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0350Of(bad)).toBeNull()
      expect(r8d0350Line(bad)).toBe('')
      expect(r8d0350Level(bad)).toBe(0)
      expect(isR8D0350(bad)).toBe(false)
    }
  })

  it('r8d0350Ids 与表键一致', () => {
    expect(r8d0350Ids()).toEqual(Object.keys(R8D0350))
  })

  it('r8d0350Level / isR8D0350 一致', () => {
    for (const key of Object.keys(R8D0350)) expect(r8d0350Level(key)).toBe(r8d0350Of(key)!.level)
    const hit = Object.keys(R8D0350).find((k) => r8d0350Level(k) >= 5)!
    expect(isR8D0350(hit)).toBe(true)
    expect(isR8D0350('nope')).toBe(false)
  })

  it('r8d0350Line 含文字', () => {
    const key = Object.keys(R8D0350)[0]
    expect(r8d0350Line(key)).toContain(r8d0350Of(key)!.text)
  })
})
