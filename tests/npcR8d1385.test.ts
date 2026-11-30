import { describe, it, expect } from 'vitest'
import { R8D1385, r8d1385Of, r8d1385Line, r8d1385Level, isR8D1385, r8d1385Ids } from '../shared/social/npcR8d1385'

describe('NPC 节俭念', () => {
  it('每人都有节俭念记录', () => {
    for (const key of Object.keys(R8D1385)) {
      const v = r8d1385Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1385Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1385)[0]
    const v = r8d1385Of(key)!
    v.text = '污染'
    expect(r8d1385Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1385Of(bad)).toBeNull()
      expect(r8d1385Line(bad)).toBe('')
      expect(r8d1385Level(bad)).toBe(0)
      expect(isR8D1385(bad)).toBe(false)
    }
  })

  it('r8d1385Ids 与表键一致', () => {
    expect(r8d1385Ids()).toEqual(Object.keys(R8D1385))
  })

  it('r8d1385Level / isR8D1385 一致', () => {
    for (const key of Object.keys(R8D1385)) expect(r8d1385Level(key)).toBe(r8d1385Of(key)!.level)
    const hit = Object.keys(R8D1385).find((k) => r8d1385Level(k) >= 5)!
    expect(isR8D1385(hit)).toBe(true)
    expect(isR8D1385('nope')).toBe(false)
  })

  it('r8d1385Line 含文字', () => {
    const key = Object.keys(R8D1385)[0]
    expect(r8d1385Line(key)).toContain(r8d1385Of(key)!.text)
  })
})
