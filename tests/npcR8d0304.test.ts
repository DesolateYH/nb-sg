import { describe, it, expect } from 'vitest'
import { R8D0304, r8d0304Of, r8d0304Line, r8d0304Level, isR8D0304, r8d0304Ids } from '../shared/social/npcR8d0304'

describe('NPC 伶俐心', () => {
  it('每人都有伶俐心记录', () => {
    for (const key of Object.keys(R8D0304)) {
      const v = r8d0304Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0304Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0304)[0]
    const v = r8d0304Of(key)!
    v.text = '污染'
    expect(r8d0304Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0304Of(bad)).toBeNull()
      expect(r8d0304Line(bad)).toBe('')
      expect(r8d0304Level(bad)).toBe(0)
      expect(isR8D0304(bad)).toBe(false)
    }
  })

  it('r8d0304Ids 与表键一致', () => {
    expect(r8d0304Ids()).toEqual(Object.keys(R8D0304))
  })

  it('r8d0304Level / isR8D0304 一致', () => {
    for (const key of Object.keys(R8D0304)) expect(r8d0304Level(key)).toBe(r8d0304Of(key)!.level)
    const hit = Object.keys(R8D0304).find((k) => r8d0304Level(k) >= 4)!
    expect(isR8D0304(hit)).toBe(true)
    expect(isR8D0304('nope')).toBe(false)
  })

  it('r8d0304Line 含文字', () => {
    const key = Object.keys(R8D0304)[0]
    expect(r8d0304Line(key)).toContain(r8d0304Of(key)!.text)
  })
})
