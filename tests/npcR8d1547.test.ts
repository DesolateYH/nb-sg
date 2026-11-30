import { describe, it, expect } from 'vitest'
import { R8D1547, r8d1547Of, r8d1547Line, r8d1547Level, isR8D1547, r8d1547Ids } from '../shared/social/npcR8d1547'

describe('NPC 精明见', () => {
  it('每人都有精明见记录', () => {
    for (const key of Object.keys(R8D1547)) {
      const v = r8d1547Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1547Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1547)[0]
    const v = r8d1547Of(key)!
    v.text = '污染'
    expect(r8d1547Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1547Of(bad)).toBeNull()
      expect(r8d1547Line(bad)).toBe('')
      expect(r8d1547Level(bad)).toBe(0)
      expect(isR8D1547(bad)).toBe(false)
    }
  })

  it('r8d1547Ids 与表键一致', () => {
    expect(r8d1547Ids()).toEqual(Object.keys(R8D1547))
  })

  it('r8d1547Level / isR8D1547 一致', () => {
    for (const key of Object.keys(R8D1547)) expect(r8d1547Level(key)).toBe(r8d1547Of(key)!.level)
    const hit = Object.keys(R8D1547).find((k) => r8d1547Level(k) >= 2)!
    expect(isR8D1547(hit)).toBe(true)
    expect(isR8D1547('nope')).toBe(false)
  })

  it('r8d1547Line 含文字', () => {
    const key = Object.keys(R8D1547)[0]
    expect(r8d1547Line(key)).toContain(r8d1547Of(key)!.text)
  })
})
