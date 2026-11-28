import { describe, it, expect } from 'vitest'
import { R8D0104, r8d0104Of, r8d0104Line, r8d0104Level, isR8D0104, r8d0104Ids } from '../shared/social/npcR8d0104'

describe('NPC 伶俐感', () => {
  it('每人都有伶俐感记录', () => {
    for (const key of Object.keys(R8D0104)) {
      const v = r8d0104Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0104Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0104)[0]
    const v = r8d0104Of(key)!
    v.text = '污染'
    expect(r8d0104Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0104Of(bad)).toBeNull()
      expect(r8d0104Line(bad)).toBe('')
      expect(r8d0104Level(bad)).toBe(0)
      expect(isR8D0104(bad)).toBe(false)
    }
  })

  it('r8d0104Ids 与表键一致', () => {
    expect(r8d0104Ids()).toEqual(Object.keys(R8D0104))
  })

  it('r8d0104Level / isR8D0104 一致', () => {
    for (const key of Object.keys(R8D0104)) expect(r8d0104Level(key)).toBe(r8d0104Of(key)!.level)
    const hit = Object.keys(R8D0104).find((k) => r8d0104Level(k) >= 4)!
    expect(isR8D0104(hit)).toBe(true)
    expect(isR8D0104('nope')).toBe(false)
  })

  it('r8d0104Line 含文字', () => {
    const key = Object.keys(R8D0104)[0]
    expect(r8d0104Line(key)).toContain(r8d0104Of(key)!.text)
  })
})
