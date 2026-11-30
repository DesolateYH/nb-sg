import { describe, it, expect } from 'vitest'
import { R8D1893, r8d1893Of, r8d1893Line, r8d1893Level, isR8D1893, r8d1893Ids } from '../shared/social/npcR8d1893'

describe('NPC 无私格', () => {
  it('每人都有无私格记录', () => {
    for (const key of Object.keys(R8D1893)) {
      const v = r8d1893Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1893Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1893)[0]
    const v = r8d1893Of(key)!
    v.text = '污染'
    expect(r8d1893Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1893Of(bad)).toBeNull()
      expect(r8d1893Line(bad)).toBe('')
      expect(r8d1893Level(bad)).toBe(0)
      expect(isR8D1893(bad)).toBe(false)
    }
  })

  it('r8d1893Ids 与表键一致', () => {
    expect(r8d1893Ids()).toEqual(Object.keys(R8D1893))
  })

  it('r8d1893Level / isR8D1893 一致', () => {
    for (const key of Object.keys(R8D1893)) expect(r8d1893Level(key)).toBe(r8d1893Of(key)!.level)
    const hit = Object.keys(R8D1893).find((k) => r8d1893Level(k) >= 3)!
    expect(isR8D1893(hit)).toBe(true)
    expect(isR8D1893('nope')).toBe(false)
  })

  it('r8d1893Line 含文字', () => {
    const key = Object.keys(R8D1893)[0]
    expect(r8d1893Line(key)).toContain(r8d1893Of(key)!.text)
  })
})
