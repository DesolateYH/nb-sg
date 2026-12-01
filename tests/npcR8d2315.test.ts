import { describe, it, expect } from 'vitest'
import { R8D2315, r8d2315Of, r8d2315Line, r8d2315Level, isR8D2315, r8d2315Ids } from '../shared/social/npcR8d2315'

describe('NPC 刚强魂', () => {
  it('每人都有刚强魂记录', () => {
    for (const key of Object.keys(R8D2315)) {
      const v = r8d2315Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2315Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2315)[0]
    const v = r8d2315Of(key)!
    v.text = '污染'
    expect(r8d2315Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2315Of(bad)).toBeNull()
      expect(r8d2315Line(bad)).toBe('')
      expect(r8d2315Level(bad)).toBe(0)
      expect(isR8D2315(bad)).toBe(false)
    }
  })

  it('r8d2315Ids 与表键一致', () => {
    expect(r8d2315Ids()).toEqual(Object.keys(R8D2315))
  })

  it('r8d2315Level / isR8D2315 一致', () => {
    for (const key of Object.keys(R8D2315)) expect(r8d2315Level(key)).toBe(r8d2315Of(key)!.level)
    const hit = Object.keys(R8D2315).find((k) => r8d2315Level(k) >= 5)!
    expect(isR8D2315(hit)).toBe(true)
    expect(isR8D2315('nope')).toBe(false)
  })

  it('r8d2315Line 含文字', () => {
    const key = Object.keys(R8D2315)[0]
    expect(r8d2315Line(key)).toContain(r8d2315Of(key)!.text)
  })
})
