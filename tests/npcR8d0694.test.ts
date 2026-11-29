import { describe, it, expect } from 'vitest'
import { R8D0694, r8d0694Of, r8d0694Line, r8d0694Level, isR8D0694, r8d0694Ids } from '../shared/social/npcR8d0694'

describe('NPC 慷慨韵', () => {
  it('每人都有慷慨韵记录', () => {
    for (const key of Object.keys(R8D0694)) {
      const v = r8d0694Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0694Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0694)[0]
    const v = r8d0694Of(key)!
    v.text = '污染'
    expect(r8d0694Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0694Of(bad)).toBeNull()
      expect(r8d0694Line(bad)).toBe('')
      expect(r8d0694Level(bad)).toBe(0)
      expect(isR8D0694(bad)).toBe(false)
    }
  })

  it('r8d0694Ids 与表键一致', () => {
    expect(r8d0694Ids()).toEqual(Object.keys(R8D0694))
  })

  it('r8d0694Level / isR8D0694 一致', () => {
    for (const key of Object.keys(R8D0694)) expect(r8d0694Level(key)).toBe(r8d0694Of(key)!.level)
    const hit = Object.keys(R8D0694).find((k) => r8d0694Level(k) >= 4)!
    expect(isR8D0694(hit)).toBe(true)
    expect(isR8D0694('nope')).toBe(false)
  })

  it('r8d0694Line 含文字', () => {
    const key = Object.keys(R8D0694)[0]
    expect(r8d0694Line(key)).toContain(r8d0694Of(key)!.text)
  })
})
