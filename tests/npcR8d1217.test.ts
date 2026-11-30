import { describe, it, expect } from 'vitest'
import { R8D1217, r8d1217Of, r8d1217Line, r8d1217Level, isR8D1217, r8d1217Ids } from '../shared/social/npcR8d1217'

describe('NPC 执着意', () => {
  it('每人都有执着意记录', () => {
    for (const key of Object.keys(R8D1217)) {
      const v = r8d1217Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1217Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1217)[0]
    const v = r8d1217Of(key)!
    v.text = '污染'
    expect(r8d1217Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1217Of(bad)).toBeNull()
      expect(r8d1217Line(bad)).toBe('')
      expect(r8d1217Level(bad)).toBe(0)
      expect(isR8D1217(bad)).toBe(false)
    }
  })

  it('r8d1217Ids 与表键一致', () => {
    expect(r8d1217Ids()).toEqual(Object.keys(R8D1217))
  })

  it('r8d1217Level / isR8D1217 一致', () => {
    for (const key of Object.keys(R8D1217)) expect(r8d1217Level(key)).toBe(r8d1217Of(key)!.level)
    const hit = Object.keys(R8D1217).find((k) => r8d1217Level(k) >= 2)!
    expect(isR8D1217(hit)).toBe(true)
    expect(isR8D1217('nope')).toBe(false)
  })

  it('r8d1217Line 含文字', () => {
    const key = Object.keys(R8D1217)[0]
    expect(r8d1217Line(key)).toContain(r8d1217Of(key)!.text)
  })
})
