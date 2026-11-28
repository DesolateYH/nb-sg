import { describe, it, expect } from 'vitest'
import { R8D0315, r8d0315Of, r8d0315Line, r8d0315Level, isR8D0315, r8d0315Ids } from '../shared/social/npcR8d0315'

describe('NPC 刚强心', () => {
  it('每人都有刚强心记录', () => {
    for (const key of Object.keys(R8D0315)) {
      const v = r8d0315Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0315Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0315)[0]
    const v = r8d0315Of(key)!
    v.text = '污染'
    expect(r8d0315Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0315Of(bad)).toBeNull()
      expect(r8d0315Line(bad)).toBe('')
      expect(r8d0315Level(bad)).toBe(0)
      expect(isR8D0315(bad)).toBe(false)
    }
  })

  it('r8d0315Ids 与表键一致', () => {
    expect(r8d0315Ids()).toEqual(Object.keys(R8D0315))
  })

  it('r8d0315Level / isR8D0315 一致', () => {
    for (const key of Object.keys(R8D0315)) expect(r8d0315Level(key)).toBe(r8d0315Of(key)!.level)
    const hit = Object.keys(R8D0315).find((k) => r8d0315Level(k) >= 5)!
    expect(isR8D0315(hit)).toBe(true)
    expect(isR8D0315('nope')).toBe(false)
  })

  it('r8d0315Line 含文字', () => {
    const key = Object.keys(R8D0315)[0]
    expect(r8d0315Line(key)).toContain(r8d0315Of(key)!.text)
  })
})
