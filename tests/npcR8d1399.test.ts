import { describe, it, expect } from 'vitest'
import { R8D1399, r8d1399Of, r8d1399Line, r8d1399Level, isR8D1399, r8d1399Ids } from '../shared/social/npcR8d1399'

describe('NPC 机智念', () => {
  it('每人都有机智念记录', () => {
    for (const key of Object.keys(R8D1399)) {
      const v = r8d1399Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1399Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1399)[0]
    const v = r8d1399Of(key)!
    v.text = '污染'
    expect(r8d1399Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1399Of(bad)).toBeNull()
      expect(r8d1399Line(bad)).toBe('')
      expect(r8d1399Level(bad)).toBe(0)
      expect(isR8D1399(bad)).toBe(false)
    }
  })

  it('r8d1399Ids 与表键一致', () => {
    expect(r8d1399Ids()).toEqual(Object.keys(R8D1399))
  })

  it('r8d1399Level / isR8D1399 一致', () => {
    for (const key of Object.keys(R8D1399)) expect(r8d1399Level(key)).toBe(r8d1399Of(key)!.level)
    const hit = Object.keys(R8D1399).find((k) => r8d1399Level(k) >= 4)!
    expect(isR8D1399(hit)).toBe(true)
    expect(isR8D1399('nope')).toBe(false)
  })

  it('r8d1399Line 含文字', () => {
    const key = Object.keys(R8D1399)[0]
    expect(r8d1399Line(key)).toContain(r8d1399Of(key)!.text)
  })
})
