import { describe, it, expect } from 'vitest'
import { R8D0349, r8d0349Of, r8d0349Line, r8d0349Level, isR8D0349, r8d0349Ids } from '../shared/social/npcR8d0349'

describe('NPC 圆滑心', () => {
  it('每人都有圆滑心记录', () => {
    for (const key of Object.keys(R8D0349)) {
      const v = r8d0349Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0349Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0349)[0]
    const v = r8d0349Of(key)!
    v.text = '污染'
    expect(r8d0349Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0349Of(bad)).toBeNull()
      expect(r8d0349Line(bad)).toBe('')
      expect(r8d0349Level(bad)).toBe(0)
      expect(isR8D0349(bad)).toBe(false)
    }
  })

  it('r8d0349Ids 与表键一致', () => {
    expect(r8d0349Ids()).toEqual(Object.keys(R8D0349))
  })

  it('r8d0349Level / isR8D0349 一致', () => {
    for (const key of Object.keys(R8D0349)) expect(r8d0349Level(key)).toBe(r8d0349Of(key)!.level)
    const hit = Object.keys(R8D0349).find((k) => r8d0349Level(k) >= 4)!
    expect(isR8D0349(hit)).toBe(true)
    expect(isR8D0349('nope')).toBe(false)
  })

  it('r8d0349Line 含文字', () => {
    const key = Object.keys(R8D0349)[0]
    expect(r8d0349Line(key)).toContain(r8d0349Of(key)!.text)
  })
})
