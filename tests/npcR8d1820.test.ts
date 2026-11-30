import { describe, it, expect } from 'vitest'
import { R8D1820, r8d1820Of, r8d1820Line, r8d1820Level, isR8D1820, r8d1820Ids } from '../shared/social/npcR8d1820'

describe('NPC 刻苦格', () => {
  it('每人都有刻苦格记录', () => {
    for (const key of Object.keys(R8D1820)) {
      const v = r8d1820Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1820Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1820)[0]
    const v = r8d1820Of(key)!
    v.text = '污染'
    expect(r8d1820Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1820Of(bad)).toBeNull()
      expect(r8d1820Line(bad)).toBe('')
      expect(r8d1820Level(bad)).toBe(0)
      expect(isR8D1820(bad)).toBe(false)
    }
  })

  it('r8d1820Ids 与表键一致', () => {
    expect(r8d1820Ids()).toEqual(Object.keys(R8D1820))
  })

  it('r8d1820Level / isR8D1820 一致', () => {
    for (const key of Object.keys(R8D1820)) expect(r8d1820Level(key)).toBe(r8d1820Of(key)!.level)
    const hit = Object.keys(R8D1820).find((k) => r8d1820Level(k) >= 5)!
    expect(isR8D1820(hit)).toBe(true)
    expect(isR8D1820('nope')).toBe(false)
  })

  it('r8d1820Line 含文字', () => {
    const key = Object.keys(R8D1820)[0]
    expect(r8d1820Line(key)).toContain(r8d1820Of(key)!.text)
  })
})
