import { describe, it, expect } from 'vitest'
import { R8D2306, r8d2306Of, r8d2306Line, r8d2306Level, isR8D2306, r8d2306Ids } from '../shared/social/npcR8d2306'

describe('NPC 果敢魂', () => {
  it('每人都有果敢魂记录', () => {
    for (const key of Object.keys(R8D2306)) {
      const v = r8d2306Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2306Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2306)[0]
    const v = r8d2306Of(key)!
    v.text = '污染'
    expect(r8d2306Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2306Of(bad)).toBeNull()
      expect(r8d2306Line(bad)).toBe('')
      expect(r8d2306Level(bad)).toBe(0)
      expect(isR8D2306(bad)).toBe(false)
    }
  })

  it('r8d2306Ids 与表键一致', () => {
    expect(r8d2306Ids()).toEqual(Object.keys(R8D2306))
  })

  it('r8d2306Level / isR8D2306 一致', () => {
    for (const key of Object.keys(R8D2306)) expect(r8d2306Level(key)).toBe(r8d2306Of(key)!.level)
    const hit = Object.keys(R8D2306).find((k) => r8d2306Level(k) >= 1)!
    expect(isR8D2306(hit)).toBe(true)
    expect(isR8D2306('nope')).toBe(false)
  })

  it('r8d2306Line 含文字', () => {
    const key = Object.keys(R8D2306)[0]
    expect(r8d2306Line(key)).toContain(r8d2306Of(key)!.text)
  })
})
