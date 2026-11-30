import { describe, it, expect } from 'vitest'
import { R8D1849, r8d1849Of, r8d1849Line, r8d1849Level, isR8D1849, r8d1849Ids } from '../shared/social/npcR8d1849'

describe('NPC 圆滑格', () => {
  it('每人都有圆滑格记录', () => {
    for (const key of Object.keys(R8D1849)) {
      const v = r8d1849Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1849Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1849)[0]
    const v = r8d1849Of(key)!
    v.text = '污染'
    expect(r8d1849Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1849Of(bad)).toBeNull()
      expect(r8d1849Line(bad)).toBe('')
      expect(r8d1849Level(bad)).toBe(0)
      expect(isR8D1849(bad)).toBe(false)
    }
  })

  it('r8d1849Ids 与表键一致', () => {
    expect(r8d1849Ids()).toEqual(Object.keys(R8D1849))
  })

  it('r8d1849Level / isR8D1849 一致', () => {
    for (const key of Object.keys(R8D1849)) expect(r8d1849Level(key)).toBe(r8d1849Of(key)!.level)
    const hit = Object.keys(R8D1849).find((k) => r8d1849Level(k) >= 4)!
    expect(isR8D1849(hit)).toBe(true)
    expect(isR8D1849('nope')).toBe(false)
  })

  it('r8d1849Line 含文字', () => {
    const key = Object.keys(R8D1849)[0]
    expect(r8d1849Line(key)).toContain(r8d1849Of(key)!.text)
  })
})
