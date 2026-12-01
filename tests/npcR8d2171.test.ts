import { describe, it, expect } from 'vitest'
import { R8D2171, r8d2171Of, r8d2171Line, r8d2171Level, isR8D2171, r8d2171Ids } from '../shared/social/npcR8d2171'

describe('NPC 大胆姿', () => {
  it('每人都有大胆姿记录', () => {
    for (const key of Object.keys(R8D2171)) {
      const v = r8d2171Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2171Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2171)[0]
    const v = r8d2171Of(key)!
    v.text = '污染'
    expect(r8d2171Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2171Of(bad)).toBeNull()
      expect(r8d2171Line(bad)).toBe('')
      expect(r8d2171Level(bad)).toBe(0)
      expect(isR8D2171(bad)).toBe(false)
    }
  })

  it('r8d2171Ids 与表键一致', () => {
    expect(r8d2171Ids()).toEqual(Object.keys(R8D2171))
  })

  it('r8d2171Level / isR8D2171 一致', () => {
    for (const key of Object.keys(R8D2171)) expect(r8d2171Level(key)).toBe(r8d2171Of(key)!.level)
    const hit = Object.keys(R8D2171).find((k) => r8d2171Level(k) >= 1)!
    expect(isR8D2171(hit)).toBe(true)
    expect(isR8D2171('nope')).toBe(false)
  })

  it('r8d2171Line 含文字', () => {
    const key = Object.keys(R8D2171)[0]
    expect(r8d2171Line(key)).toContain(r8d2171Of(key)!.text)
  })
})
