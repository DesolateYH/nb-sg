import { describe, it, expect } from 'vitest'
import { R8D1744, r8d1744Of, r8d1744Line, r8d1744Level, isR8D1744, r8d1744Ids } from '../shared/social/npcR8d1744'

describe('NPC 小心品', () => {
  it('每人都有小心品记录', () => {
    for (const key of Object.keys(R8D1744)) {
      const v = r8d1744Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1744Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1744)[0]
    const v = r8d1744Of(key)!
    v.text = '污染'
    expect(r8d1744Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1744Of(bad)).toBeNull()
      expect(r8d1744Line(bad)).toBe('')
      expect(r8d1744Level(bad)).toBe(0)
      expect(isR8D1744(bad)).toBe(false)
    }
  })

  it('r8d1744Ids 与表键一致', () => {
    expect(r8d1744Ids()).toEqual(Object.keys(R8D1744))
  })

  it('r8d1744Level / isR8D1744 一致', () => {
    for (const key of Object.keys(R8D1744)) expect(r8d1744Level(key)).toBe(r8d1744Of(key)!.level)
    const hit = Object.keys(R8D1744).find((k) => r8d1744Level(k) >= 4)!
    expect(isR8D1744(hit)).toBe(true)
    expect(isR8D1744('nope')).toBe(false)
  })

  it('r8d1744Line 含文字', () => {
    const key = Object.keys(R8D1744)[0]
    expect(r8d1744Line(key)).toContain(r8d1744Of(key)!.text)
  })
})
