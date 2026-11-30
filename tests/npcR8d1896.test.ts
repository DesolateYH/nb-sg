import { describe, it, expect } from 'vitest'
import { R8D1896, r8d1896Of, r8d1896Line, r8d1896Level, isR8D1896, r8d1896Ids } from '../shared/social/npcR8d1896'

describe('NPC 专心格', () => {
  it('每人都有专心格记录', () => {
    for (const key of Object.keys(R8D1896)) {
      const v = r8d1896Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1896Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1896)[0]
    const v = r8d1896Of(key)!
    v.text = '污染'
    expect(r8d1896Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1896Of(bad)).toBeNull()
      expect(r8d1896Line(bad)).toBe('')
      expect(r8d1896Level(bad)).toBe(0)
      expect(isR8D1896(bad)).toBe(false)
    }
  })

  it('r8d1896Ids 与表键一致', () => {
    expect(r8d1896Ids()).toEqual(Object.keys(R8D1896))
  })

  it('r8d1896Level / isR8D1896 一致', () => {
    for (const key of Object.keys(R8D1896)) expect(r8d1896Level(key)).toBe(r8d1896Of(key)!.level)
    const hit = Object.keys(R8D1896).find((k) => r8d1896Level(k) >= 1)!
    expect(isR8D1896(hit)).toBe(true)
    expect(isR8D1896('nope')).toBe(false)
  })

  it('r8d1896Line 含文字', () => {
    const key = Object.keys(R8D1896)[0]
    expect(r8d1896Line(key)).toContain(r8d1896Of(key)!.text)
  })
})
