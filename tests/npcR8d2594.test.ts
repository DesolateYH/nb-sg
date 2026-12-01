import { describe, it, expect } from 'vitest'
import { R8D2594, r8d2594Of, r8d2594Line, r8d2594Level, isR8D2594, r8d2594Ids } from '../shared/social/npcR8d2594'

describe('NPC 慷慨锐', () => {
  it('每人都有慷慨锐记录', () => {
    for (const key of Object.keys(R8D2594)) {
      const v = r8d2594Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2594Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2594)[0]
    const v = r8d2594Of(key)!
    v.text = '污染'
    expect(r8d2594Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2594Of(bad)).toBeNull()
      expect(r8d2594Line(bad)).toBe('')
      expect(r8d2594Level(bad)).toBe(0)
      expect(isR8D2594(bad)).toBe(false)
    }
  })

  it('r8d2594Ids 与表键一致', () => {
    expect(r8d2594Ids()).toEqual(Object.keys(R8D2594))
  })

  it('r8d2594Level / isR8D2594 一致', () => {
    for (const key of Object.keys(R8D2594)) expect(r8d2594Level(key)).toBe(r8d2594Of(key)!.level)
    const hit = Object.keys(R8D2594).find((k) => r8d2594Level(k) >= 4)!
    expect(isR8D2594(hit)).toBe(true)
    expect(isR8D2594('nope')).toBe(false)
  })

  it('r8d2594Line 含文字', () => {
    const key = Object.keys(R8D2594)[0]
    expect(r8d2594Line(key)).toContain(r8d2594Of(key)!.text)
  })
})
