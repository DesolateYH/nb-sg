import { describe, it, expect } from 'vitest'
import { R8D2002, r8d2002Of, r8d2002Line, r8d2002Level, isR8D2002, r8d2002Ids } from '../shared/social/npcR8d2002'

describe('NPC 睿智风', () => {
  it('每人都有睿智风记录', () => {
    for (const key of Object.keys(R8D2002)) {
      const v = r8d2002Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2002Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2002)[0]
    const v = r8d2002Of(key)!
    v.text = '污染'
    expect(r8d2002Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2002Of(bad)).toBeNull()
      expect(r8d2002Line(bad)).toBe('')
      expect(r8d2002Level(bad)).toBe(0)
      expect(isR8D2002(bad)).toBe(false)
    }
  })

  it('r8d2002Ids 与表键一致', () => {
    expect(r8d2002Ids()).toEqual(Object.keys(R8D2002))
  })

  it('r8d2002Level / isR8D2002 一致', () => {
    for (const key of Object.keys(R8D2002)) expect(r8d2002Level(key)).toBe(r8d2002Of(key)!.level)
    const hit = Object.keys(R8D2002).find((k) => r8d2002Level(k) >= 2)!
    expect(isR8D2002(hit)).toBe(true)
    expect(isR8D2002('nope')).toBe(false)
  })

  it('r8d2002Line 含文字', () => {
    const key = Object.keys(R8D2002)[0]
    expect(r8d2002Line(key)).toContain(r8d2002Of(key)!.text)
  })
})
