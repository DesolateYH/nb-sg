import { describe, it, expect } from 'vitest'
import { R8D2829, r8d2829Of, r8d2829Line, r8d2829Level, isR8D2829, r8d2829Ids } from '../shared/social/npcR8d2829'

describe('NPC 忠厚肃', () => {
  it('每人都有忠厚肃记录', () => {
    for (const key of Object.keys(R8D2829)) {
      const v = r8d2829Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2829Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2829)[0]
    const v = r8d2829Of(key)!
    v.text = '污染'
    expect(r8d2829Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2829Of(bad)).toBeNull()
      expect(r8d2829Line(bad)).toBe('')
      expect(r8d2829Level(bad)).toBe(0)
      expect(isR8D2829(bad)).toBe(false)
    }
  })

  it('r8d2829Ids 与表键一致', () => {
    expect(r8d2829Ids()).toEqual(Object.keys(R8D2829))
  })

  it('r8d2829Level / isR8D2829 一致', () => {
    for (const key of Object.keys(R8D2829)) expect(r8d2829Level(key)).toBe(r8d2829Of(key)!.level)
    const hit = Object.keys(R8D2829).find((k) => r8d2829Level(k) >= 4)!
    expect(isR8D2829(hit)).toBe(true)
    expect(isR8D2829('nope')).toBe(false)
  })

  it('r8d2829Line 含文字', () => {
    const key = Object.keys(R8D2829)[0]
    expect(r8d2829Line(key)).toContain(r8d2829Of(key)!.text)
  })
})
