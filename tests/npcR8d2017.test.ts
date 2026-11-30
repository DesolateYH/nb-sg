import { describe, it, expect } from 'vitest'
import { R8D2017, r8d2017Of, r8d2017Line, r8d2017Level, isR8D2017, r8d2017Ids } from '../shared/social/npcR8d2017'

describe('NPC 执着风', () => {
  it('每人都有执着风记录', () => {
    for (const key of Object.keys(R8D2017)) {
      const v = r8d2017Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2017Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2017)[0]
    const v = r8d2017Of(key)!
    v.text = '污染'
    expect(r8d2017Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2017Of(bad)).toBeNull()
      expect(r8d2017Line(bad)).toBe('')
      expect(r8d2017Level(bad)).toBe(0)
      expect(isR8D2017(bad)).toBe(false)
    }
  })

  it('r8d2017Ids 与表键一致', () => {
    expect(r8d2017Ids()).toEqual(Object.keys(R8D2017))
  })

  it('r8d2017Level / isR8D2017 一致', () => {
    for (const key of Object.keys(R8D2017)) expect(r8d2017Level(key)).toBe(r8d2017Of(key)!.level)
    const hit = Object.keys(R8D2017).find((k) => r8d2017Level(k) >= 2)!
    expect(isR8D2017(hit)).toBe(true)
    expect(isR8D2017('nope')).toBe(false)
  })

  it('r8d2017Line 含文字', () => {
    const key = Object.keys(R8D2017)[0]
    expect(r8d2017Line(key)).toContain(r8d2017Of(key)!.text)
  })
})
