import { describe, it, expect } from 'vitest'
import { R8D1066, r8d1066Of, r8d1066Line, r8d1066Level, isR8D1066, r8d1066Ids } from '../shared/social/npcR8d1066'

describe('NPC 自强志', () => {
  it('每人都有自强志记录', () => {
    for (const key of Object.keys(R8D1066)) {
      const v = r8d1066Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1066Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1066)[0]
    const v = r8d1066Of(key)!
    v.text = '污染'
    expect(r8d1066Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1066Of(bad)).toBeNull()
      expect(r8d1066Line(bad)).toBe('')
      expect(r8d1066Level(bad)).toBe(0)
      expect(isR8D1066(bad)).toBe(false)
    }
  })

  it('r8d1066Ids 与表键一致', () => {
    expect(r8d1066Ids()).toEqual(Object.keys(R8D1066))
  })

  it('r8d1066Level / isR8D1066 一致', () => {
    for (const key of Object.keys(R8D1066)) expect(r8d1066Level(key)).toBe(r8d1066Of(key)!.level)
    const hit = Object.keys(R8D1066).find((k) => r8d1066Level(k) >= 1)!
    expect(isR8D1066(hit)).toBe(true)
    expect(isR8D1066('nope')).toBe(false)
  })

  it('r8d1066Line 含文字', () => {
    const key = Object.keys(R8D1066)[0]
    expect(r8d1066Line(key)).toContain(r8d1066Of(key)!.text)
  })
})
