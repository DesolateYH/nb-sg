import { describe, it, expect } from 'vitest'
import { R8D2092, r8d2092Of, r8d2092Line, r8d2092Level, isR8D2092, r8d2092Ids } from '../shared/social/npcR8d2092'

describe('NPC 担当风', () => {
  it('每人都有担当风记录', () => {
    for (const key of Object.keys(R8D2092)) {
      const v = r8d2092Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2092Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2092)[0]
    const v = r8d2092Of(key)!
    v.text = '污染'
    expect(r8d2092Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2092Of(bad)).toBeNull()
      expect(r8d2092Line(bad)).toBe('')
      expect(r8d2092Level(bad)).toBe(0)
      expect(isR8D2092(bad)).toBe(false)
    }
  })

  it('r8d2092Ids 与表键一致', () => {
    expect(r8d2092Ids()).toEqual(Object.keys(R8D2092))
  })

  it('r8d2092Level / isR8D2092 一致', () => {
    for (const key of Object.keys(R8D2092)) expect(r8d2092Level(key)).toBe(r8d2092Of(key)!.level)
    const hit = Object.keys(R8D2092).find((k) => r8d2092Level(k) >= 2)!
    expect(isR8D2092(hit)).toBe(true)
    expect(isR8D2092('nope')).toBe(false)
  })

  it('r8d2092Line 含文字', () => {
    const key = Object.keys(R8D2092)[0]
    expect(r8d2092Line(key)).toContain(r8d2092Of(key)!.text)
  })
})
