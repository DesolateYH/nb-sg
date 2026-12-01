import { describe, it, expect } from 'vitest'
import { R8D2946, r8d2946Of, r8d2946Line, r8d2946Level, isR8D2946, r8d2946Ids } from '../shared/social/npcR8d2946'

describe('NPC 机警穆', () => {
  it('每人都有机警穆记录', () => {
    for (const key of Object.keys(R8D2946)) {
      const v = r8d2946Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2946Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2946)[0]
    const v = r8d2946Of(key)!
    v.text = '污染'
    expect(r8d2946Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2946Of(bad)).toBeNull()
      expect(r8d2946Line(bad)).toBe('')
      expect(r8d2946Level(bad)).toBe(0)
      expect(isR8D2946(bad)).toBe(false)
    }
  })

  it('r8d2946Ids 与表键一致', () => {
    expect(r8d2946Ids()).toEqual(Object.keys(R8D2946))
  })

  it('r8d2946Level / isR8D2946 一致', () => {
    for (const key of Object.keys(R8D2946)) expect(r8d2946Level(key)).toBe(r8d2946Of(key)!.level)
    const hit = Object.keys(R8D2946).find((k) => r8d2946Level(k) >= 1)!
    expect(isR8D2946(hit)).toBe(true)
    expect(isR8D2946('nope')).toBe(false)
  })

  it('r8d2946Line 含文字', () => {
    const key = Object.keys(R8D2946)[0]
    expect(r8d2946Line(key)).toContain(r8d2946Of(key)!.text)
  })
})
