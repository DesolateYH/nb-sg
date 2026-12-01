import { describe, it, expect } from 'vitest'
import { R8D2462, r8d2462Of, r8d2462Line, r8d2462Level, isR8D2462, r8d2462Ids } from '../shared/social/npcR8d2462'

describe('NPC 诙谐魄', () => {
  it('每人都有诙谐魄记录', () => {
    for (const key of Object.keys(R8D2462)) {
      const v = r8d2462Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2462Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2462)[0]
    const v = r8d2462Of(key)!
    v.text = '污染'
    expect(r8d2462Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2462Of(bad)).toBeNull()
      expect(r8d2462Line(bad)).toBe('')
      expect(r8d2462Level(bad)).toBe(0)
      expect(isR8D2462(bad)).toBe(false)
    }
  })

  it('r8d2462Ids 与表键一致', () => {
    expect(r8d2462Ids()).toEqual(Object.keys(R8D2462))
  })

  it('r8d2462Level / isR8D2462 一致', () => {
    for (const key of Object.keys(R8D2462)) expect(r8d2462Level(key)).toBe(r8d2462Of(key)!.level)
    const hit = Object.keys(R8D2462).find((k) => r8d2462Level(k) >= 2)!
    expect(isR8D2462(hit)).toBe(true)
    expect(isR8D2462('nope')).toBe(false)
  })

  it('r8d2462Line 含文字', () => {
    const key = Object.keys(R8D2462)[0]
    expect(r8d2462Line(key)).toContain(r8d2462Of(key)!.text)
  })
})
