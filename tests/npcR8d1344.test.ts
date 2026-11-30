import { describe, it, expect } from 'vitest'
import { R8D1344, r8d1344Of, r8d1344Line, r8d1344Level, isR8D1344, r8d1344Ids } from '../shared/social/npcR8d1344'

describe('NPC 小心念', () => {
  it('每人都有小心念记录', () => {
    for (const key of Object.keys(R8D1344)) {
      const v = r8d1344Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1344Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1344)[0]
    const v = r8d1344Of(key)!
    v.text = '污染'
    expect(r8d1344Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1344Of(bad)).toBeNull()
      expect(r8d1344Line(bad)).toBe('')
      expect(r8d1344Level(bad)).toBe(0)
      expect(isR8D1344(bad)).toBe(false)
    }
  })

  it('r8d1344Ids 与表键一致', () => {
    expect(r8d1344Ids()).toEqual(Object.keys(R8D1344))
  })

  it('r8d1344Level / isR8D1344 一致', () => {
    for (const key of Object.keys(R8D1344)) expect(r8d1344Level(key)).toBe(r8d1344Of(key)!.level)
    const hit = Object.keys(R8D1344).find((k) => r8d1344Level(k) >= 4)!
    expect(isR8D1344(hit)).toBe(true)
    expect(isR8D1344('nope')).toBe(false)
  })

  it('r8d1344Line 含文字', () => {
    const key = Object.keys(R8D1344)[0]
    expect(r8d1344Line(key)).toContain(r8d1344Of(key)!.text)
  })
})
