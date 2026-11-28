import { describe, it, expect } from 'vitest'
import { R8D0547, r8d0547Of, r8d0547Line, r8d0547Level, isR8D0547, r8d0547Ids } from '../shared/social/npcR8d0547'

describe('NPC 精明神', () => {
  it('每人都有精明神记录', () => {
    for (const key of Object.keys(R8D0547)) {
      const v = r8d0547Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0547Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0547)[0]
    const v = r8d0547Of(key)!
    v.text = '污染'
    expect(r8d0547Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0547Of(bad)).toBeNull()
      expect(r8d0547Line(bad)).toBe('')
      expect(r8d0547Level(bad)).toBe(0)
      expect(isR8D0547(bad)).toBe(false)
    }
  })

  it('r8d0547Ids 与表键一致', () => {
    expect(r8d0547Ids()).toEqual(Object.keys(R8D0547))
  })

  it('r8d0547Level / isR8D0547 一致', () => {
    for (const key of Object.keys(R8D0547)) expect(r8d0547Level(key)).toBe(r8d0547Of(key)!.level)
    const hit = Object.keys(R8D0547).find((k) => r8d0547Level(k) >= 2)!
    expect(isR8D0547(hit)).toBe(true)
    expect(isR8D0547('nope')).toBe(false)
  })

  it('r8d0547Line 含文字', () => {
    const key = Object.keys(R8D0547)[0]
    expect(r8d0547Line(key)).toContain(r8d0547Of(key)!.text)
  })
})
