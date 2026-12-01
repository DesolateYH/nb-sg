import { describe, it, expect } from 'vitest'
import { R8D2869, r8d2869Of, r8d2869Line, r8d2869Level, isR8D2869, r8d2869Ids } from '../shared/social/npcR8d2869'

describe('NPC 英勇肃', () => {
  it('每人都有英勇肃记录', () => {
    for (const key of Object.keys(R8D2869)) {
      const v = r8d2869Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2869Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2869)[0]
    const v = r8d2869Of(key)!
    v.text = '污染'
    expect(r8d2869Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2869Of(bad)).toBeNull()
      expect(r8d2869Line(bad)).toBe('')
      expect(r8d2869Level(bad)).toBe(0)
      expect(isR8D2869(bad)).toBe(false)
    }
  })

  it('r8d2869Ids 与表键一致', () => {
    expect(r8d2869Ids()).toEqual(Object.keys(R8D2869))
  })

  it('r8d2869Level / isR8D2869 一致', () => {
    for (const key of Object.keys(R8D2869)) expect(r8d2869Level(key)).toBe(r8d2869Of(key)!.level)
    const hit = Object.keys(R8D2869).find((k) => r8d2869Level(k) >= 4)!
    expect(isR8D2869(hit)).toBe(true)
    expect(isR8D2869('nope')).toBe(false)
  })

  it('r8d2869Line 含文字', () => {
    const key = Object.keys(R8D2869)[0]
    expect(r8d2869Line(key)).toContain(r8d2869Of(key)!.text)
  })
})
