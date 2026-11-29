import { describe, it, expect } from 'vitest'
import { R8D0956, r8d0956Of, r8d0956Line, r8d0956Level, isR8D0956, r8d0956Ids } from '../shared/social/npcR8d0956'

describe('NPC 仁厚锋', () => {
  it('每人都有仁厚锋记录', () => {
    for (const key of Object.keys(R8D0956)) {
      const v = r8d0956Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0956Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0956)[0]
    const v = r8d0956Of(key)!
    v.text = '污染'
    expect(r8d0956Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0956Of(bad)).toBeNull()
      expect(r8d0956Line(bad)).toBe('')
      expect(r8d0956Level(bad)).toBe(0)
      expect(isR8D0956(bad)).toBe(false)
    }
  })

  it('r8d0956Ids 与表键一致', () => {
    expect(r8d0956Ids()).toEqual(Object.keys(R8D0956))
  })

  it('r8d0956Level / isR8D0956 一致', () => {
    for (const key of Object.keys(R8D0956)) expect(r8d0956Level(key)).toBe(r8d0956Of(key)!.level)
    const hit = Object.keys(R8D0956).find((k) => r8d0956Level(k) >= 1)!
    expect(isR8D0956(hit)).toBe(true)
    expect(isR8D0956('nope')).toBe(false)
  })

  it('r8d0956Line 含文字', () => {
    const key = Object.keys(R8D0956)[0]
    expect(r8d0956Line(key)).toContain(r8d0956Of(key)!.text)
  })
})
