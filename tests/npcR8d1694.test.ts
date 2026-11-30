import { describe, it, expect } from 'vitest'
import { R8D1694, r8d1694Of, r8d1694Line, r8d1694Level, isR8D1694, r8d1694Ids } from '../shared/social/npcR8d1694'

describe('NPC 慷慨识', () => {
  it('每人都有慷慨识记录', () => {
    for (const key of Object.keys(R8D1694)) {
      const v = r8d1694Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1694Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1694)[0]
    const v = r8d1694Of(key)!
    v.text = '污染'
    expect(r8d1694Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1694Of(bad)).toBeNull()
      expect(r8d1694Line(bad)).toBe('')
      expect(r8d1694Level(bad)).toBe(0)
      expect(isR8D1694(bad)).toBe(false)
    }
  })

  it('r8d1694Ids 与表键一致', () => {
    expect(r8d1694Ids()).toEqual(Object.keys(R8D1694))
  })

  it('r8d1694Level / isR8D1694 一致', () => {
    for (const key of Object.keys(R8D1694)) expect(r8d1694Level(key)).toBe(r8d1694Of(key)!.level)
    const hit = Object.keys(R8D1694).find((k) => r8d1694Level(k) >= 4)!
    expect(isR8D1694(hit)).toBe(true)
    expect(isR8D1694('nope')).toBe(false)
  })

  it('r8d1694Line 含文字', () => {
    const key = Object.keys(R8D1694)[0]
    expect(r8d1694Line(key)).toContain(r8d1694Of(key)!.text)
  })
})
