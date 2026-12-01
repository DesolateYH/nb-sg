import { describe, it, expect } from 'vitest'
import { R8D2167, r8d2167Of, r8d2167Line, r8d2167Level, isR8D2167, r8d2167Ids } from '../shared/social/npcR8d2167'

describe('NPC 自立姿', () => {
  it('每人都有自立姿记录', () => {
    for (const key of Object.keys(R8D2167)) {
      const v = r8d2167Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2167Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2167)[0]
    const v = r8d2167Of(key)!
    v.text = '污染'
    expect(r8d2167Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2167Of(bad)).toBeNull()
      expect(r8d2167Line(bad)).toBe('')
      expect(r8d2167Level(bad)).toBe(0)
      expect(isR8D2167(bad)).toBe(false)
    }
  })

  it('r8d2167Ids 与表键一致', () => {
    expect(r8d2167Ids()).toEqual(Object.keys(R8D2167))
  })

  it('r8d2167Level / isR8D2167 一致', () => {
    for (const key of Object.keys(R8D2167)) expect(r8d2167Level(key)).toBe(r8d2167Of(key)!.level)
    const hit = Object.keys(R8D2167).find((k) => r8d2167Level(k) >= 2)!
    expect(isR8D2167(hit)).toBe(true)
    expect(isR8D2167('nope')).toBe(false)
  })

  it('r8d2167Line 含文字', () => {
    const key = Object.keys(R8D2167)[0]
    expect(r8d2167Line(key)).toContain(r8d2167Of(key)!.text)
  })
})
