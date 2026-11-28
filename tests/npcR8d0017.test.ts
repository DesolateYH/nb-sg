import { describe, it, expect } from 'vitest'
import { R8D0017, r8d0017Of, r8d0017Line, r8d0017Level, isR8D0017, r8d0017Ids } from '../shared/social/npcR8d0017'

describe('NPC 执着度', () => {
  it('每人都有执着度记录', () => {
    for (const key of Object.keys(R8D0017)) {
      const v = r8d0017Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0017Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0017)[0]
    const v = r8d0017Of(key)!
    v.text = '污染'
    expect(r8d0017Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0017Of(bad)).toBeNull()
      expect(r8d0017Line(bad)).toBe('')
      expect(r8d0017Level(bad)).toBe(0)
      expect(isR8D0017(bad)).toBe(false)
    }
  })

  it('r8d0017Ids 与表键一致', () => {
    expect(r8d0017Ids()).toEqual(Object.keys(R8D0017))
  })

  it('r8d0017Level / isR8D0017 一致', () => {
    for (const key of Object.keys(R8D0017)) expect(r8d0017Level(key)).toBe(r8d0017Of(key)!.level)
    const hit = Object.keys(R8D0017).find((k) => r8d0017Level(k) >= 2)!
    expect(isR8D0017(hit)).toBe(true)
    expect(isR8D0017('nope')).toBe(false)
  })

  it('r8d0017Line 含文字', () => {
    const key = Object.keys(R8D0017)[0]
    expect(r8d0017Line(key)).toContain(r8d0017Of(key)!.text)
  })
})
