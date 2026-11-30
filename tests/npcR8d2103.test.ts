import { describe, it, expect } from 'vitest'
import { R8D2103, r8d2103Of, r8d2103Line, r8d2103Level, isR8D2103, r8d2103Ids } from '../shared/social/npcR8d2103'

describe('NPC 机敏姿', () => {
  it('每人都有机敏姿记录', () => {
    for (const key of Object.keys(R8D2103)) {
      const v = r8d2103Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2103Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2103)[0]
    const v = r8d2103Of(key)!
    v.text = '污染'
    expect(r8d2103Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2103Of(bad)).toBeNull()
      expect(r8d2103Line(bad)).toBe('')
      expect(r8d2103Level(bad)).toBe(0)
      expect(isR8D2103(bad)).toBe(false)
    }
  })

  it('r8d2103Ids 与表键一致', () => {
    expect(r8d2103Ids()).toEqual(Object.keys(R8D2103))
  })

  it('r8d2103Level / isR8D2103 一致', () => {
    for (const key of Object.keys(R8D2103)) expect(r8d2103Level(key)).toBe(r8d2103Of(key)!.level)
    const hit = Object.keys(R8D2103).find((k) => r8d2103Level(k) >= 3)!
    expect(isR8D2103(hit)).toBe(true)
    expect(isR8D2103('nope')).toBe(false)
  })

  it('r8d2103Line 含文字', () => {
    const key = Object.keys(R8D2103)[0]
    expect(r8d2103Line(key)).toContain(r8d2103Of(key)!.text)
  })
})
