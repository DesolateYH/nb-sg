import { describe, it, expect } from 'vitest'
import { R8D2471, r8d2471Of, r8d2471Line, r8d2471Level, isR8D2471, r8d2471Ids } from '../shared/social/npcR8d2471'

describe('NPC 大胆魄', () => {
  it('每人都有大胆魄记录', () => {
    for (const key of Object.keys(R8D2471)) {
      const v = r8d2471Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2471Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2471)[0]
    const v = r8d2471Of(key)!
    v.text = '污染'
    expect(r8d2471Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2471Of(bad)).toBeNull()
      expect(r8d2471Line(bad)).toBe('')
      expect(r8d2471Level(bad)).toBe(0)
      expect(isR8D2471(bad)).toBe(false)
    }
  })

  it('r8d2471Ids 与表键一致', () => {
    expect(r8d2471Ids()).toEqual(Object.keys(R8D2471))
  })

  it('r8d2471Level / isR8D2471 一致', () => {
    for (const key of Object.keys(R8D2471)) expect(r8d2471Level(key)).toBe(r8d2471Of(key)!.level)
    const hit = Object.keys(R8D2471).find((k) => r8d2471Level(k) >= 1)!
    expect(isR8D2471(hit)).toBe(true)
    expect(isR8D2471('nope')).toBe(false)
  })

  it('r8d2471Line 含文字', () => {
    const key = Object.keys(R8D2471)[0]
    expect(r8d2471Line(key)).toContain(r8d2471Of(key)!.text)
  })
})
