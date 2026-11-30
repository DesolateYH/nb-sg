import { describe, it, expect } from 'vitest'
import { R8D1149, r8d1149Of, r8d1149Line, r8d1149Level, isR8D1149, r8d1149Ids } from '../shared/social/npcR8d1149'

describe('NPC 圆滑情', () => {
  it('每人都有圆滑情记录', () => {
    for (const key of Object.keys(R8D1149)) {
      const v = r8d1149Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1149Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1149)[0]
    const v = r8d1149Of(key)!
    v.text = '污染'
    expect(r8d1149Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1149Of(bad)).toBeNull()
      expect(r8d1149Line(bad)).toBe('')
      expect(r8d1149Level(bad)).toBe(0)
      expect(isR8D1149(bad)).toBe(false)
    }
  })

  it('r8d1149Ids 与表键一致', () => {
    expect(r8d1149Ids()).toEqual(Object.keys(R8D1149))
  })

  it('r8d1149Level / isR8D1149 一致', () => {
    for (const key of Object.keys(R8D1149)) expect(r8d1149Level(key)).toBe(r8d1149Of(key)!.level)
    const hit = Object.keys(R8D1149).find((k) => r8d1149Level(k) >= 4)!
    expect(isR8D1149(hit)).toBe(true)
    expect(isR8D1149('nope')).toBe(false)
  })

  it('r8d1149Line 含文字', () => {
    const key = Object.keys(R8D1149)[0]
    expect(r8d1149Line(key)).toContain(r8d1149Of(key)!.text)
  })
})
