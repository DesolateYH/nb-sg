import { describe, it, expect } from 'vitest'
import { R8D2547, r8d2547Of, r8d2547Line, r8d2547Level, isR8D2547, r8d2547Ids } from '../shared/social/npcR8d2547'

describe('NPC 精明锐', () => {
  it('每人都有精明锐记录', () => {
    for (const key of Object.keys(R8D2547)) {
      const v = r8d2547Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2547Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2547)[0]
    const v = r8d2547Of(key)!
    v.text = '污染'
    expect(r8d2547Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2547Of(bad)).toBeNull()
      expect(r8d2547Line(bad)).toBe('')
      expect(r8d2547Level(bad)).toBe(0)
      expect(isR8D2547(bad)).toBe(false)
    }
  })

  it('r8d2547Ids 与表键一致', () => {
    expect(r8d2547Ids()).toEqual(Object.keys(R8D2547))
  })

  it('r8d2547Level / isR8D2547 一致', () => {
    for (const key of Object.keys(R8D2547)) expect(r8d2547Level(key)).toBe(r8d2547Of(key)!.level)
    const hit = Object.keys(R8D2547).find((k) => r8d2547Level(k) >= 2)!
    expect(isR8D2547(hit)).toBe(true)
    expect(isR8D2547('nope')).toBe(false)
  })

  it('r8d2547Line 含文字', () => {
    const key = Object.keys(R8D2547)[0]
    expect(r8d2547Line(key)).toContain(r8d2547Of(key)!.text)
  })
})
