import { describe, it, expect } from 'vitest'
import { R8D2349, r8d2349Of, r8d2349Line, r8d2349Level, isR8D2349, r8d2349Ids } from '../shared/social/npcR8d2349'

describe('NPC 圆滑魂', () => {
  it('每人都有圆滑魂记录', () => {
    for (const key of Object.keys(R8D2349)) {
      const v = r8d2349Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2349Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2349)[0]
    const v = r8d2349Of(key)!
    v.text = '污染'
    expect(r8d2349Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2349Of(bad)).toBeNull()
      expect(r8d2349Line(bad)).toBe('')
      expect(r8d2349Level(bad)).toBe(0)
      expect(isR8D2349(bad)).toBe(false)
    }
  })

  it('r8d2349Ids 与表键一致', () => {
    expect(r8d2349Ids()).toEqual(Object.keys(R8D2349))
  })

  it('r8d2349Level / isR8D2349 一致', () => {
    for (const key of Object.keys(R8D2349)) expect(r8d2349Level(key)).toBe(r8d2349Of(key)!.level)
    const hit = Object.keys(R8D2349).find((k) => r8d2349Level(k) >= 4)!
    expect(isR8D2349(hit)).toBe(true)
    expect(isR8D2349('nope')).toBe(false)
  })

  it('r8d2349Line 含文字', () => {
    const key = Object.keys(R8D2349)[0]
    expect(r8d2349Line(key)).toContain(r8d2349Of(key)!.text)
  })
})
