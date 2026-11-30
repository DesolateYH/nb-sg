import { describe, it, expect } from 'vitest'
import { R8D1315, r8d1315Of, r8d1315Line, r8d1315Level, isR8D1315, r8d1315Ids } from '../shared/social/npcR8d1315'

describe('NPC 刚强念', () => {
  it('每人都有刚强念记录', () => {
    for (const key of Object.keys(R8D1315)) {
      const v = r8d1315Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1315Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1315)[0]
    const v = r8d1315Of(key)!
    v.text = '污染'
    expect(r8d1315Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1315Of(bad)).toBeNull()
      expect(r8d1315Line(bad)).toBe('')
      expect(r8d1315Level(bad)).toBe(0)
      expect(isR8D1315(bad)).toBe(false)
    }
  })

  it('r8d1315Ids 与表键一致', () => {
    expect(r8d1315Ids()).toEqual(Object.keys(R8D1315))
  })

  it('r8d1315Level / isR8D1315 一致', () => {
    for (const key of Object.keys(R8D1315)) expect(r8d1315Level(key)).toBe(r8d1315Of(key)!.level)
    const hit = Object.keys(R8D1315).find((k) => r8d1315Level(k) >= 5)!
    expect(isR8D1315(hit)).toBe(true)
    expect(isR8D1315('nope')).toBe(false)
  })

  it('r8d1315Line 含文字', () => {
    const key = Object.keys(R8D1315)[0]
    expect(r8d1315Line(key)).toContain(r8d1315Of(key)!.text)
  })
})
