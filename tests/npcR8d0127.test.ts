import { describe, it, expect } from 'vitest'
import { R8D0127, r8d0127Of, r8d0127Line, r8d0127Level, isR8D0127, r8d0127Ids } from '../shared/social/npcR8d0127'

describe('NPC 稳重感', () => {
  it('每人都有稳重感记录', () => {
    for (const key of Object.keys(R8D0127)) {
      const v = r8d0127Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0127Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0127)[0]
    const v = r8d0127Of(key)!
    v.text = '污染'
    expect(r8d0127Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0127Of(bad)).toBeNull()
      expect(r8d0127Line(bad)).toBe('')
      expect(r8d0127Level(bad)).toBe(0)
      expect(isR8D0127(bad)).toBe(false)
    }
  })

  it('r8d0127Ids 与表键一致', () => {
    expect(r8d0127Ids()).toEqual(Object.keys(R8D0127))
  })

  it('r8d0127Level / isR8D0127 一致', () => {
    for (const key of Object.keys(R8D0127)) expect(r8d0127Level(key)).toBe(r8d0127Of(key)!.level)
    const hit = Object.keys(R8D0127).find((k) => r8d0127Level(k) >= 2)!
    expect(isR8D0127(hit)).toBe(true)
    expect(isR8D0127('nope')).toBe(false)
  })

  it('r8d0127Line 含文字', () => {
    const key = Object.keys(R8D0127)[0]
    expect(r8d0127Line(key)).toContain(r8d0127Of(key)!.text)
  })
})
