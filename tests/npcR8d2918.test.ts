import { describe, it, expect } from 'vitest'
import { R8D2918, r8d2918Of, r8d2918Line, r8d2918Level, isR8D2918, r8d2918Ids } from '../shared/social/npcR8d2918'

describe('NPC 勤勉穆', () => {
  it('每人都有勤勉穆记录', () => {
    for (const key of Object.keys(R8D2918)) {
      const v = r8d2918Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2918Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2918)[0]
    const v = r8d2918Of(key)!
    v.text = '污染'
    expect(r8d2918Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2918Of(bad)).toBeNull()
      expect(r8d2918Line(bad)).toBe('')
      expect(r8d2918Level(bad)).toBe(0)
      expect(isR8D2918(bad)).toBe(false)
    }
  })

  it('r8d2918Ids 与表键一致', () => {
    expect(r8d2918Ids()).toEqual(Object.keys(R8D2918))
  })

  it('r8d2918Level / isR8D2918 一致', () => {
    for (const key of Object.keys(R8D2918)) expect(r8d2918Level(key)).toBe(r8d2918Of(key)!.level)
    const hit = Object.keys(R8D2918).find((k) => r8d2918Level(k) >= 3)!
    expect(isR8D2918(hit)).toBe(true)
    expect(isR8D2918('nope')).toBe(false)
  })

  it('r8d2918Line 含文字', () => {
    const key = Object.keys(R8D2918)[0]
    expect(r8d2918Line(key)).toContain(r8d2918Of(key)!.text)
  })
})
