import { describe, it, expect } from 'vitest'
import { R8D2304, r8d2304Of, r8d2304Line, r8d2304Level, isR8D2304, r8d2304Ids } from '../shared/social/npcR8d2304'

describe('NPC 伶俐魂', () => {
  it('每人都有伶俐魂记录', () => {
    for (const key of Object.keys(R8D2304)) {
      const v = r8d2304Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2304Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2304)[0]
    const v = r8d2304Of(key)!
    v.text = '污染'
    expect(r8d2304Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2304Of(bad)).toBeNull()
      expect(r8d2304Line(bad)).toBe('')
      expect(r8d2304Level(bad)).toBe(0)
      expect(isR8D2304(bad)).toBe(false)
    }
  })

  it('r8d2304Ids 与表键一致', () => {
    expect(r8d2304Ids()).toEqual(Object.keys(R8D2304))
  })

  it('r8d2304Level / isR8D2304 一致', () => {
    for (const key of Object.keys(R8D2304)) expect(r8d2304Level(key)).toBe(r8d2304Of(key)!.level)
    const hit = Object.keys(R8D2304).find((k) => r8d2304Level(k) >= 4)!
    expect(isR8D2304(hit)).toBe(true)
    expect(isR8D2304('nope')).toBe(false)
  })

  it('r8d2304Line 含文字', () => {
    const key = Object.keys(R8D2304)[0]
    expect(r8d2304Line(key)).toContain(r8d2304Of(key)!.text)
  })
})
