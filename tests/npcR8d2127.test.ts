import { describe, it, expect } from 'vitest'
import { R8D2127, r8d2127Of, r8d2127Line, r8d2127Level, isR8D2127, r8d2127Ids } from '../shared/social/npcR8d2127'

describe('NPC 稳重姿', () => {
  it('每人都有稳重姿记录', () => {
    for (const key of Object.keys(R8D2127)) {
      const v = r8d2127Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2127Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2127)[0]
    const v = r8d2127Of(key)!
    v.text = '污染'
    expect(r8d2127Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2127Of(bad)).toBeNull()
      expect(r8d2127Line(bad)).toBe('')
      expect(r8d2127Level(bad)).toBe(0)
      expect(isR8D2127(bad)).toBe(false)
    }
  })

  it('r8d2127Ids 与表键一致', () => {
    expect(r8d2127Ids()).toEqual(Object.keys(R8D2127))
  })

  it('r8d2127Level / isR8D2127 一致', () => {
    for (const key of Object.keys(R8D2127)) expect(r8d2127Level(key)).toBe(r8d2127Of(key)!.level)
    const hit = Object.keys(R8D2127).find((k) => r8d2127Level(k) >= 2)!
    expect(isR8D2127(hit)).toBe(true)
    expect(isR8D2127('nope')).toBe(false)
  })

  it('r8d2127Line 含文字', () => {
    const key = Object.keys(R8D2127)[0]
    expect(r8d2127Line(key)).toContain(r8d2127Of(key)!.text)
  })
})
