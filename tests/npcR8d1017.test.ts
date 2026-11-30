import { describe, it, expect } from 'vitest'
import { R8D1017, r8d1017Of, r8d1017Line, r8d1017Level, isR8D1017, r8d1017Ids } from '../shared/social/npcR8d1017'

describe('NPC 执着志', () => {
  it('每人都有执着志记录', () => {
    for (const key of Object.keys(R8D1017)) {
      const v = r8d1017Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1017Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1017)[0]
    const v = r8d1017Of(key)!
    v.text = '污染'
    expect(r8d1017Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1017Of(bad)).toBeNull()
      expect(r8d1017Line(bad)).toBe('')
      expect(r8d1017Level(bad)).toBe(0)
      expect(isR8D1017(bad)).toBe(false)
    }
  })

  it('r8d1017Ids 与表键一致', () => {
    expect(r8d1017Ids()).toEqual(Object.keys(R8D1017))
  })

  it('r8d1017Level / isR8D1017 一致', () => {
    for (const key of Object.keys(R8D1017)) expect(r8d1017Level(key)).toBe(r8d1017Of(key)!.level)
    const hit = Object.keys(R8D1017).find((k) => r8d1017Level(k) >= 2)!
    expect(isR8D1017(hit)).toBe(true)
    expect(isR8D1017('nope')).toBe(false)
  })

  it('r8d1017Line 含文字', () => {
    const key = Object.keys(R8D1017)[0]
    expect(r8d1017Line(key)).toContain(r8d1017Of(key)!.text)
  })
})
