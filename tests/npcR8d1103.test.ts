import { describe, it, expect } from 'vitest'
import { R8D1103, r8d1103Of, r8d1103Line, r8d1103Level, isR8D1103, r8d1103Ids } from '../shared/social/npcR8d1103'

describe('NPC 机敏情', () => {
  it('每人都有机敏情记录', () => {
    for (const key of Object.keys(R8D1103)) {
      const v = r8d1103Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1103Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1103)[0]
    const v = r8d1103Of(key)!
    v.text = '污染'
    expect(r8d1103Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1103Of(bad)).toBeNull()
      expect(r8d1103Line(bad)).toBe('')
      expect(r8d1103Level(bad)).toBe(0)
      expect(isR8D1103(bad)).toBe(false)
    }
  })

  it('r8d1103Ids 与表键一致', () => {
    expect(r8d1103Ids()).toEqual(Object.keys(R8D1103))
  })

  it('r8d1103Level / isR8D1103 一致', () => {
    for (const key of Object.keys(R8D1103)) expect(r8d1103Level(key)).toBe(r8d1103Of(key)!.level)
    const hit = Object.keys(R8D1103).find((k) => r8d1103Level(k) >= 3)!
    expect(isR8D1103(hit)).toBe(true)
    expect(isR8D1103('nope')).toBe(false)
  })

  it('r8d1103Line 含文字', () => {
    const key = Object.keys(R8D1103)[0]
    expect(r8d1103Line(key)).toContain(r8d1103Of(key)!.text)
  })
})
