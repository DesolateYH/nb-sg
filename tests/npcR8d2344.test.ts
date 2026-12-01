import { describe, it, expect } from 'vitest'
import { R8D2344, r8d2344Of, r8d2344Line, r8d2344Level, isR8D2344, r8d2344Ids } from '../shared/social/npcR8d2344'

describe('NPC 小心魂', () => {
  it('每人都有小心魂记录', () => {
    for (const key of Object.keys(R8D2344)) {
      const v = r8d2344Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2344Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2344)[0]
    const v = r8d2344Of(key)!
    v.text = '污染'
    expect(r8d2344Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2344Of(bad)).toBeNull()
      expect(r8d2344Line(bad)).toBe('')
      expect(r8d2344Level(bad)).toBe(0)
      expect(isR8D2344(bad)).toBe(false)
    }
  })

  it('r8d2344Ids 与表键一致', () => {
    expect(r8d2344Ids()).toEqual(Object.keys(R8D2344))
  })

  it('r8d2344Level / isR8D2344 一致', () => {
    for (const key of Object.keys(R8D2344)) expect(r8d2344Level(key)).toBe(r8d2344Of(key)!.level)
    const hit = Object.keys(R8D2344).find((k) => r8d2344Level(k) >= 4)!
    expect(isR8D2344(hit)).toBe(true)
    expect(isR8D2344('nope')).toBe(false)
  })

  it('r8d2344Line 含文字', () => {
    const key = Object.keys(R8D2344)[0]
    expect(r8d2344Line(key)).toContain(r8d2344Of(key)!.text)
  })
})
