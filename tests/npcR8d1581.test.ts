import { describe, it, expect } from 'vitest'
import { R8D1581, r8d1581Of, r8d1581Line, r8d1581Level, isR8D1581, r8d1581Ids } from '../shared/social/npcR8d1581'

describe('NPC 体贴见', () => {
  it('每人都有体贴见记录', () => {
    for (const key of Object.keys(R8D1581)) {
      const v = r8d1581Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1581Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1581)[0]
    const v = r8d1581Of(key)!
    v.text = '污染'
    expect(r8d1581Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1581Of(bad)).toBeNull()
      expect(r8d1581Line(bad)).toBe('')
      expect(r8d1581Level(bad)).toBe(0)
      expect(isR8D1581(bad)).toBe(false)
    }
  })

  it('r8d1581Ids 与表键一致', () => {
    expect(r8d1581Ids()).toEqual(Object.keys(R8D1581))
  })

  it('r8d1581Level / isR8D1581 一致', () => {
    for (const key of Object.keys(R8D1581)) expect(r8d1581Level(key)).toBe(r8d1581Of(key)!.level)
    const hit = Object.keys(R8D1581).find((k) => r8d1581Level(k) >= 1)!
    expect(isR8D1581(hit)).toBe(true)
    expect(isR8D1581('nope')).toBe(false)
  })

  it('r8d1581Line 含文字', () => {
    const key = Object.keys(R8D1581)[0]
    expect(r8d1581Line(key)).toContain(r8d1581Of(key)!.text)
  })
})
