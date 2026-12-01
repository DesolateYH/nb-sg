import { describe, it, expect } from 'vitest'
import { R8D2320, r8d2320Of, r8d2320Line, r8d2320Level, isR8D2320, r8d2320Ids } from '../shared/social/npcR8d2320'

describe('NPC 刻苦魂', () => {
  it('每人都有刻苦魂记录', () => {
    for (const key of Object.keys(R8D2320)) {
      const v = r8d2320Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2320Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2320)[0]
    const v = r8d2320Of(key)!
    v.text = '污染'
    expect(r8d2320Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2320Of(bad)).toBeNull()
      expect(r8d2320Line(bad)).toBe('')
      expect(r8d2320Level(bad)).toBe(0)
      expect(isR8D2320(bad)).toBe(false)
    }
  })

  it('r8d2320Ids 与表键一致', () => {
    expect(r8d2320Ids()).toEqual(Object.keys(R8D2320))
  })

  it('r8d2320Level / isR8D2320 一致', () => {
    for (const key of Object.keys(R8D2320)) expect(r8d2320Level(key)).toBe(r8d2320Of(key)!.level)
    const hit = Object.keys(R8D2320).find((k) => r8d2320Level(k) >= 5)!
    expect(isR8D2320(hit)).toBe(true)
    expect(isR8D2320('nope')).toBe(false)
  })

  it('r8d2320Line 含文字', () => {
    const key = Object.keys(R8D2320)[0]
    expect(r8d2320Line(key)).toContain(r8d2320Of(key)!.text)
  })
})
