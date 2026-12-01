import { describe, it, expect } from 'vitest'
import { R8D2744, r8d2744Of, r8d2744Line, r8d2744Level, isR8D2744, r8d2744Ids } from '../shared/social/npcR8d2744'

describe('NPC 小心朗', () => {
  it('每人都有小心朗记录', () => {
    for (const key of Object.keys(R8D2744)) {
      const v = r8d2744Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2744Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2744)[0]
    const v = r8d2744Of(key)!
    v.text = '污染'
    expect(r8d2744Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2744Of(bad)).toBeNull()
      expect(r8d2744Line(bad)).toBe('')
      expect(r8d2744Level(bad)).toBe(0)
      expect(isR8D2744(bad)).toBe(false)
    }
  })

  it('r8d2744Ids 与表键一致', () => {
    expect(r8d2744Ids()).toEqual(Object.keys(R8D2744))
  })

  it('r8d2744Level / isR8D2744 一致', () => {
    for (const key of Object.keys(R8D2744)) expect(r8d2744Level(key)).toBe(r8d2744Of(key)!.level)
    const hit = Object.keys(R8D2744).find((k) => r8d2744Level(k) >= 4)!
    expect(isR8D2744(hit)).toBe(true)
    expect(isR8D2744('nope')).toBe(false)
  })

  it('r8d2744Line 含文字', () => {
    const key = Object.keys(R8D2744)[0]
    expect(r8d2744Line(key)).toContain(r8d2744Of(key)!.text)
  })
})
