import { describe, it, expect } from 'vitest'
import { R8D2864, r8d2864Of, r8d2864Line, r8d2864Level, isR8D2864, r8d2864Ids } from '../shared/social/npcR8d2864'

describe('NPC 滑稽肃', () => {
  it('每人都有滑稽肃记录', () => {
    for (const key of Object.keys(R8D2864)) {
      const v = r8d2864Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2864Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2864)[0]
    const v = r8d2864Of(key)!
    v.text = '污染'
    expect(r8d2864Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2864Of(bad)).toBeNull()
      expect(r8d2864Line(bad)).toBe('')
      expect(r8d2864Level(bad)).toBe(0)
      expect(isR8D2864(bad)).toBe(false)
    }
  })

  it('r8d2864Ids 与表键一致', () => {
    expect(r8d2864Ids()).toEqual(Object.keys(R8D2864))
  })

  it('r8d2864Level / isR8D2864 一致', () => {
    for (const key of Object.keys(R8D2864)) expect(r8d2864Level(key)).toBe(r8d2864Of(key)!.level)
    const hit = Object.keys(R8D2864).find((k) => r8d2864Level(k) >= 4)!
    expect(isR8D2864(hit)).toBe(true)
    expect(isR8D2864('nope')).toBe(false)
  })

  it('r8d2864Line 含文字', () => {
    const key = Object.keys(R8D2864)[0]
    expect(r8d2864Line(key)).toContain(r8d2864Of(key)!.text)
  })
})
