import { describe, it, expect } from 'vitest'
import { R8D1349, r8d1349Of, r8d1349Line, r8d1349Level, isR8D1349, r8d1349Ids } from '../shared/social/npcR8d1349'

describe('NPC 圆滑念', () => {
  it('每人都有圆滑念记录', () => {
    for (const key of Object.keys(R8D1349)) {
      const v = r8d1349Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1349Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1349)[0]
    const v = r8d1349Of(key)!
    v.text = '污染'
    expect(r8d1349Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1349Of(bad)).toBeNull()
      expect(r8d1349Line(bad)).toBe('')
      expect(r8d1349Level(bad)).toBe(0)
      expect(isR8D1349(bad)).toBe(false)
    }
  })

  it('r8d1349Ids 与表键一致', () => {
    expect(r8d1349Ids()).toEqual(Object.keys(R8D1349))
  })

  it('r8d1349Level / isR8D1349 一致', () => {
    for (const key of Object.keys(R8D1349)) expect(r8d1349Level(key)).toBe(r8d1349Of(key)!.level)
    const hit = Object.keys(R8D1349).find((k) => r8d1349Level(k) >= 4)!
    expect(isR8D1349(hit)).toBe(true)
    expect(isR8D1349('nope')).toBe(false)
  })

  it('r8d1349Line 含文字', () => {
    const key = Object.keys(R8D1349)[0]
    expect(r8d1349Line(key)).toContain(r8d1349Of(key)!.text)
  })
})
