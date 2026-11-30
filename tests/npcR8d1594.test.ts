import { describe, it, expect } from 'vitest'
import { R8D1594, r8d1594Of, r8d1594Line, r8d1594Level, isR8D1594, r8d1594Ids } from '../shared/social/npcR8d1594'

describe('NPC 慷慨见', () => {
  it('每人都有慷慨见记录', () => {
    for (const key of Object.keys(R8D1594)) {
      const v = r8d1594Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1594Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1594)[0]
    const v = r8d1594Of(key)!
    v.text = '污染'
    expect(r8d1594Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1594Of(bad)).toBeNull()
      expect(r8d1594Line(bad)).toBe('')
      expect(r8d1594Level(bad)).toBe(0)
      expect(isR8D1594(bad)).toBe(false)
    }
  })

  it('r8d1594Ids 与表键一致', () => {
    expect(r8d1594Ids()).toEqual(Object.keys(R8D1594))
  })

  it('r8d1594Level / isR8D1594 一致', () => {
    for (const key of Object.keys(R8D1594)) expect(r8d1594Level(key)).toBe(r8d1594Of(key)!.level)
    const hit = Object.keys(R8D1594).find((k) => r8d1594Level(k) >= 4)!
    expect(isR8D1594(hit)).toBe(true)
    expect(isR8D1594('nope')).toBe(false)
  })

  it('r8d1594Line 含文字', () => {
    const key = Object.keys(R8D1594)[0]
    expect(r8d1594Line(key)).toContain(r8d1594Of(key)!.text)
  })
})
