import { describe, it, expect } from 'vitest'
import { R8D1788, r8d1788Of, r8d1788Line, r8d1788Level, isR8D1788, r8d1788Ids } from '../shared/social/npcR8d1788'

describe('NPC 清白品', () => {
  it('每人都有清白品记录', () => {
    for (const key of Object.keys(R8D1788)) {
      const v = r8d1788Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1788Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1788)[0]
    const v = r8d1788Of(key)!
    v.text = '污染'
    expect(r8d1788Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1788Of(bad)).toBeNull()
      expect(r8d1788Line(bad)).toBe('')
      expect(r8d1788Level(bad)).toBe(0)
      expect(isR8D1788(bad)).toBe(false)
    }
  })

  it('r8d1788Ids 与表键一致', () => {
    expect(r8d1788Ids()).toEqual(Object.keys(R8D1788))
  })

  it('r8d1788Level / isR8D1788 一致', () => {
    for (const key of Object.keys(R8D1788)) expect(r8d1788Level(key)).toBe(r8d1788Of(key)!.level)
    const hit = Object.keys(R8D1788).find((k) => r8d1788Level(k) >= 3)!
    expect(isR8D1788(hit)).toBe(true)
    expect(isR8D1788('nope')).toBe(false)
  })

  it('r8d1788Line 含文字', () => {
    const key = Object.keys(R8D1788)[0]
    expect(r8d1788Line(key)).toContain(r8d1788Of(key)!.text)
  })
})
