import { describe, it, expect } from 'vitest'
import { R8D2694, r8d2694Of, r8d2694Line, r8d2694Level, isR8D2694, r8d2694Ids } from '../shared/social/npcR8d2694'

describe('NPC 慷慨韧', () => {
  it('每人都有慷慨韧记录', () => {
    for (const key of Object.keys(R8D2694)) {
      const v = r8d2694Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2694Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2694)[0]
    const v = r8d2694Of(key)!
    v.text = '污染'
    expect(r8d2694Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2694Of(bad)).toBeNull()
      expect(r8d2694Line(bad)).toBe('')
      expect(r8d2694Level(bad)).toBe(0)
      expect(isR8D2694(bad)).toBe(false)
    }
  })

  it('r8d2694Ids 与表键一致', () => {
    expect(r8d2694Ids()).toEqual(Object.keys(R8D2694))
  })

  it('r8d2694Level / isR8D2694 一致', () => {
    for (const key of Object.keys(R8D2694)) expect(r8d2694Level(key)).toBe(r8d2694Of(key)!.level)
    const hit = Object.keys(R8D2694).find((k) => r8d2694Level(k) >= 4)!
    expect(isR8D2694(hit)).toBe(true)
    expect(isR8D2694('nope')).toBe(false)
  })

  it('r8d2694Line 含文字', () => {
    const key = Object.keys(R8D2694)[0]
    expect(r8d2694Line(key)).toContain(r8d2694Of(key)!.text)
  })
})
