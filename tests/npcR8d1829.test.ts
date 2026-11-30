import { describe, it, expect } from 'vitest'
import { R8D1829, r8d1829Of, r8d1829Line, r8d1829Level, isR8D1829, r8d1829Ids } from '../shared/social/npcR8d1829'

describe('NPC 忠厚格', () => {
  it('每人都有忠厚格记录', () => {
    for (const key of Object.keys(R8D1829)) {
      const v = r8d1829Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1829Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1829)[0]
    const v = r8d1829Of(key)!
    v.text = '污染'
    expect(r8d1829Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1829Of(bad)).toBeNull()
      expect(r8d1829Line(bad)).toBe('')
      expect(r8d1829Level(bad)).toBe(0)
      expect(isR8D1829(bad)).toBe(false)
    }
  })

  it('r8d1829Ids 与表键一致', () => {
    expect(r8d1829Ids()).toEqual(Object.keys(R8D1829))
  })

  it('r8d1829Level / isR8D1829 一致', () => {
    for (const key of Object.keys(R8D1829)) expect(r8d1829Level(key)).toBe(r8d1829Of(key)!.level)
    const hit = Object.keys(R8D1829).find((k) => r8d1829Level(k) >= 4)!
    expect(isR8D1829(hit)).toBe(true)
    expect(isR8D1829('nope')).toBe(false)
  })

  it('r8d1829Line 含文字', () => {
    const key = Object.keys(R8D1829)[0]
    expect(r8d1829Line(key)).toContain(r8d1829Of(key)!.text)
  })
})
