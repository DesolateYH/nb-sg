import { describe, it, expect } from 'vitest'
import { R8D2792, r8d2792Of, r8d2792Line, r8d2792Level, isR8D2792, r8d2792Ids } from '../shared/social/npcR8d2792'

describe('NPC 担当朗', () => {
  it('每人都有担当朗记录', () => {
    for (const key of Object.keys(R8D2792)) {
      const v = r8d2792Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2792Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2792)[0]
    const v = r8d2792Of(key)!
    v.text = '污染'
    expect(r8d2792Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2792Of(bad)).toBeNull()
      expect(r8d2792Line(bad)).toBe('')
      expect(r8d2792Level(bad)).toBe(0)
      expect(isR8D2792(bad)).toBe(false)
    }
  })

  it('r8d2792Ids 与表键一致', () => {
    expect(r8d2792Ids()).toEqual(Object.keys(R8D2792))
  })

  it('r8d2792Level / isR8D2792 一致', () => {
    for (const key of Object.keys(R8D2792)) expect(r8d2792Level(key)).toBe(r8d2792Of(key)!.level)
    const hit = Object.keys(R8D2792).find((k) => r8d2792Level(k) >= 2)!
    expect(isR8D2792(hit)).toBe(true)
    expect(isR8D2792('nope')).toBe(false)
  })

  it('r8d2792Line 含文字', () => {
    const key = Object.keys(R8D2792)[0]
    expect(r8d2792Line(key)).toContain(r8d2792Of(key)!.text)
  })
})
