import { describe, it, expect } from 'vitest'
import { R8D0347, r8d0347Of, r8d0347Line, r8d0347Level, isR8D0347, r8d0347Ids } from '../shared/social/npcR8d0347'

describe('NPC 精明心', () => {
  it('每人都有精明心记录', () => {
    for (const key of Object.keys(R8D0347)) {
      const v = r8d0347Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0347Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0347)[0]
    const v = r8d0347Of(key)!
    v.text = '污染'
    expect(r8d0347Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0347Of(bad)).toBeNull()
      expect(r8d0347Line(bad)).toBe('')
      expect(r8d0347Level(bad)).toBe(0)
      expect(isR8D0347(bad)).toBe(false)
    }
  })

  it('r8d0347Ids 与表键一致', () => {
    expect(r8d0347Ids()).toEqual(Object.keys(R8D0347))
  })

  it('r8d0347Level / isR8D0347 一致', () => {
    for (const key of Object.keys(R8D0347)) expect(r8d0347Level(key)).toBe(r8d0347Of(key)!.level)
    const hit = Object.keys(R8D0347).find((k) => r8d0347Level(k) >= 2)!
    expect(isR8D0347(hit)).toBe(true)
    expect(isR8D0347('nope')).toBe(false)
  })

  it('r8d0347Line 含文字', () => {
    const key = Object.keys(R8D0347)[0]
    expect(r8d0347Line(key)).toContain(r8d0347Of(key)!.text)
  })
})
