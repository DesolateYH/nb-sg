import { describe, it, expect } from 'vitest'
import { R8D2416, r8d2416Of, r8d2416Line, r8d2416Level, isR8D2416, r8d2416Ids } from '../shared/social/npcR8d2416'

describe('NPC 倔强魄', () => {
  it('每人都有倔强魄记录', () => {
    for (const key of Object.keys(R8D2416)) {
      const v = r8d2416Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2416Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2416)[0]
    const v = r8d2416Of(key)!
    v.text = '污染'
    expect(r8d2416Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2416Of(bad)).toBeNull()
      expect(r8d2416Line(bad)).toBe('')
      expect(r8d2416Level(bad)).toBe(0)
      expect(isR8D2416(bad)).toBe(false)
    }
  })

  it('r8d2416Ids 与表键一致', () => {
    expect(r8d2416Ids()).toEqual(Object.keys(R8D2416))
  })

  it('r8d2416Level / isR8D2416 一致', () => {
    for (const key of Object.keys(R8D2416)) expect(r8d2416Level(key)).toBe(r8d2416Of(key)!.level)
    const hit = Object.keys(R8D2416).find((k) => r8d2416Level(k) >= 1)!
    expect(isR8D2416(hit)).toBe(true)
    expect(isR8D2416('nope')).toBe(false)
  })

  it('r8d2416Line 含文字', () => {
    const key = Object.keys(R8D2416)[0]
    expect(r8d2416Line(key)).toContain(r8d2416Of(key)!.text)
  })
})
