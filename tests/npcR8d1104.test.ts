import { describe, it, expect } from 'vitest'
import { R8D1104, r8d1104Of, r8d1104Line, r8d1104Level, isR8D1104, r8d1104Ids } from '../shared/social/npcR8d1104'

describe('NPC 伶俐情', () => {
  it('每人都有伶俐情记录', () => {
    for (const key of Object.keys(R8D1104)) {
      const v = r8d1104Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1104Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1104)[0]
    const v = r8d1104Of(key)!
    v.text = '污染'
    expect(r8d1104Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1104Of(bad)).toBeNull()
      expect(r8d1104Line(bad)).toBe('')
      expect(r8d1104Level(bad)).toBe(0)
      expect(isR8D1104(bad)).toBe(false)
    }
  })

  it('r8d1104Ids 与表键一致', () => {
    expect(r8d1104Ids()).toEqual(Object.keys(R8D1104))
  })

  it('r8d1104Level / isR8D1104 一致', () => {
    for (const key of Object.keys(R8D1104)) expect(r8d1104Level(key)).toBe(r8d1104Of(key)!.level)
    const hit = Object.keys(R8D1104).find((k) => r8d1104Level(k) >= 4)!
    expect(isR8D1104(hit)).toBe(true)
    expect(isR8D1104('nope')).toBe(false)
  })

  it('r8d1104Line 含文字', () => {
    const key = Object.keys(R8D1104)[0]
    expect(r8d1104Line(key)).toContain(r8d1104Of(key)!.text)
  })
})
