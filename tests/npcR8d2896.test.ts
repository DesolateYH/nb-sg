import { describe, it, expect } from 'vitest'
import { R8D2896, r8d2896Of, r8d2896Line, r8d2896Level, isR8D2896, r8d2896Ids } from '../shared/social/npcR8d2896'

describe('NPC 专心肃', () => {
  it('每人都有专心肃记录', () => {
    for (const key of Object.keys(R8D2896)) {
      const v = r8d2896Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2896Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2896)[0]
    const v = r8d2896Of(key)!
    v.text = '污染'
    expect(r8d2896Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2896Of(bad)).toBeNull()
      expect(r8d2896Line(bad)).toBe('')
      expect(r8d2896Level(bad)).toBe(0)
      expect(isR8D2896(bad)).toBe(false)
    }
  })

  it('r8d2896Ids 与表键一致', () => {
    expect(r8d2896Ids()).toEqual(Object.keys(R8D2896))
  })

  it('r8d2896Level / isR8D2896 一致', () => {
    for (const key of Object.keys(R8D2896)) expect(r8d2896Level(key)).toBe(r8d2896Of(key)!.level)
    const hit = Object.keys(R8D2896).find((k) => r8d2896Level(k) >= 1)!
    expect(isR8D2896(hit)).toBe(true)
    expect(isR8D2896('nope')).toBe(false)
  })

  it('r8d2896Line 含文字', () => {
    const key = Object.keys(R8D2896)[0]
    expect(r8d2896Line(key)).toContain(r8d2896Of(key)!.text)
  })
})
