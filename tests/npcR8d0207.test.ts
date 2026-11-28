import { describe, it, expect } from 'vitest'
import { R8D0207, r8d0207Of, r8d0207Line, r8d0207Level, isR8D0207, r8d0207Ids } from '../shared/social/npcR8d0207'

describe('NPC 坚毅性', () => {
  it('每人都有坚毅性记录', () => {
    for (const key of Object.keys(R8D0207)) {
      const v = r8d0207Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0207Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0207)[0]
    const v = r8d0207Of(key)!
    v.text = '污染'
    expect(r8d0207Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0207Of(bad)).toBeNull()
      expect(r8d0207Line(bad)).toBe('')
      expect(r8d0207Level(bad)).toBe(0)
      expect(isR8D0207(bad)).toBe(false)
    }
  })

  it('r8d0207Ids 与表键一致', () => {
    expect(r8d0207Ids()).toEqual(Object.keys(R8D0207))
  })

  it('r8d0207Level / isR8D0207 一致', () => {
    for (const key of Object.keys(R8D0207)) expect(r8d0207Level(key)).toBe(r8d0207Of(key)!.level)
    const hit = Object.keys(R8D0207).find((k) => r8d0207Level(k) >= 2)!
    expect(isR8D0207(hit)).toBe(true)
    expect(isR8D0207('nope')).toBe(false)
  })

  it('r8d0207Line 含文字', () => {
    const key = Object.keys(R8D0207)[0]
    expect(r8d0207Line(key)).toContain(r8d0207Of(key)!.text)
  })
})
