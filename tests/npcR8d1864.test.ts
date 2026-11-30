import { describe, it, expect } from 'vitest'
import { R8D1864, r8d1864Of, r8d1864Line, r8d1864Level, isR8D1864, r8d1864Ids } from '../shared/social/npcR8d1864'

describe('NPC 滑稽格', () => {
  it('每人都有滑稽格记录', () => {
    for (const key of Object.keys(R8D1864)) {
      const v = r8d1864Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1864Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1864)[0]
    const v = r8d1864Of(key)!
    v.text = '污染'
    expect(r8d1864Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1864Of(bad)).toBeNull()
      expect(r8d1864Line(bad)).toBe('')
      expect(r8d1864Level(bad)).toBe(0)
      expect(isR8D1864(bad)).toBe(false)
    }
  })

  it('r8d1864Ids 与表键一致', () => {
    expect(r8d1864Ids()).toEqual(Object.keys(R8D1864))
  })

  it('r8d1864Level / isR8D1864 一致', () => {
    for (const key of Object.keys(R8D1864)) expect(r8d1864Level(key)).toBe(r8d1864Of(key)!.level)
    const hit = Object.keys(R8D1864).find((k) => r8d1864Level(k) >= 4)!
    expect(isR8D1864(hit)).toBe(true)
    expect(isR8D1864('nope')).toBe(false)
  })

  it('r8d1864Line 含文字', () => {
    const key = Object.keys(R8D1864)[0]
    expect(r8d1864Line(key)).toContain(r8d1864Of(key)!.text)
  })
})
