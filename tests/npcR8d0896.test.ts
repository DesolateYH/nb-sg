import { describe, it, expect } from 'vitest'
import { R8D0896, r8d0896Of, r8d0896Line, r8d0896Level, isR8D0896, r8d0896Ids } from '../shared/social/npcR8d0896'

describe('NPC 专心胆', () => {
  it('每人都有专心胆记录', () => {
    for (const key of Object.keys(R8D0896)) {
      const v = r8d0896Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0896Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0896)[0]
    const v = r8d0896Of(key)!
    v.text = '污染'
    expect(r8d0896Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0896Of(bad)).toBeNull()
      expect(r8d0896Line(bad)).toBe('')
      expect(r8d0896Level(bad)).toBe(0)
      expect(isR8D0896(bad)).toBe(false)
    }
  })

  it('r8d0896Ids 与表键一致', () => {
    expect(r8d0896Ids()).toEqual(Object.keys(R8D0896))
  })

  it('r8d0896Level / isR8D0896 一致', () => {
    for (const key of Object.keys(R8D0896)) expect(r8d0896Level(key)).toBe(r8d0896Of(key)!.level)
    const hit = Object.keys(R8D0896).find((k) => r8d0896Level(k) >= 1)!
    expect(isR8D0896(hit)).toBe(true)
    expect(isR8D0896('nope')).toBe(false)
  })

  it('r8d0896Line 含文字', () => {
    const key = Object.keys(R8D0896)[0]
    expect(r8d0896Line(key)).toContain(r8d0896Of(key)!.text)
  })
})
