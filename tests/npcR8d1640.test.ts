import { describe, it, expect } from 'vitest'
import { R8D1640, r8d1640Of, r8d1640Line, r8d1640Level, isR8D1640, r8d1640Ids } from '../shared/social/npcR8d1640'

describe('NPC 亲切识', () => {
  it('每人都有亲切识记录', () => {
    for (const key of Object.keys(R8D1640)) {
      const v = r8d1640Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1640Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1640)[0]
    const v = r8d1640Of(key)!
    v.text = '污染'
    expect(r8d1640Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1640Of(bad)).toBeNull()
      expect(r8d1640Line(bad)).toBe('')
      expect(r8d1640Level(bad)).toBe(0)
      expect(isR8D1640(bad)).toBe(false)
    }
  })

  it('r8d1640Ids 与表键一致', () => {
    expect(r8d1640Ids()).toEqual(Object.keys(R8D1640))
  })

  it('r8d1640Level / isR8D1640 一致', () => {
    for (const key of Object.keys(R8D1640)) expect(r8d1640Level(key)).toBe(r8d1640Of(key)!.level)
    const hit = Object.keys(R8D1640).find((k) => r8d1640Level(k) >= 5)!
    expect(isR8D1640(hit)).toBe(true)
    expect(isR8D1640('nope')).toBe(false)
  })

  it('r8d1640Line 含文字', () => {
    const key = Object.keys(R8D1640)[0]
    expect(r8d1640Line(key)).toContain(r8d1640Of(key)!.text)
  })
})
