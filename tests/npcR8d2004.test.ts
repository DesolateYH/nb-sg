import { describe, it, expect } from 'vitest'
import { R8D2004, r8d2004Of, r8d2004Line, r8d2004Level, isR8D2004, r8d2004Ids } from '../shared/social/npcR8d2004'

describe('NPC 伶俐风', () => {
  it('每人都有伶俐风记录', () => {
    for (const key of Object.keys(R8D2004)) {
      const v = r8d2004Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2004Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2004)[0]
    const v = r8d2004Of(key)!
    v.text = '污染'
    expect(r8d2004Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2004Of(bad)).toBeNull()
      expect(r8d2004Line(bad)).toBe('')
      expect(r8d2004Level(bad)).toBe(0)
      expect(isR8D2004(bad)).toBe(false)
    }
  })

  it('r8d2004Ids 与表键一致', () => {
    expect(r8d2004Ids()).toEqual(Object.keys(R8D2004))
  })

  it('r8d2004Level / isR8D2004 一致', () => {
    for (const key of Object.keys(R8D2004)) expect(r8d2004Level(key)).toBe(r8d2004Of(key)!.level)
    const hit = Object.keys(R8D2004).find((k) => r8d2004Level(k) >= 4)!
    expect(isR8D2004(hit)).toBe(true)
    expect(isR8D2004('nope')).toBe(false)
  })

  it('r8d2004Line 含文字', () => {
    const key = Object.keys(R8D2004)[0]
    expect(r8d2004Line(key)).toContain(r8d2004Of(key)!.text)
  })
})
