import { describe, it, expect } from 'vitest'
import { R8D2104, r8d2104Of, r8d2104Line, r8d2104Level, isR8D2104, r8d2104Ids } from '../shared/social/npcR8d2104'

describe('NPC 伶俐姿', () => {
  it('每人都有伶俐姿记录', () => {
    for (const key of Object.keys(R8D2104)) {
      const v = r8d2104Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2104Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2104)[0]
    const v = r8d2104Of(key)!
    v.text = '污染'
    expect(r8d2104Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2104Of(bad)).toBeNull()
      expect(r8d2104Line(bad)).toBe('')
      expect(r8d2104Level(bad)).toBe(0)
      expect(isR8D2104(bad)).toBe(false)
    }
  })

  it('r8d2104Ids 与表键一致', () => {
    expect(r8d2104Ids()).toEqual(Object.keys(R8D2104))
  })

  it('r8d2104Level / isR8D2104 一致', () => {
    for (const key of Object.keys(R8D2104)) expect(r8d2104Level(key)).toBe(r8d2104Of(key)!.level)
    const hit = Object.keys(R8D2104).find((k) => r8d2104Level(k) >= 4)!
    expect(isR8D2104(hit)).toBe(true)
    expect(isR8D2104('nope')).toBe(false)
  })

  it('r8d2104Line 含文字', () => {
    const key = Object.keys(R8D2104)[0]
    expect(r8d2104Line(key)).toContain(r8d2104Of(key)!.text)
  })
})
