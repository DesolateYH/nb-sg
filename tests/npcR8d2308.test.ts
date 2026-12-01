import { describe, it, expect } from 'vitest'
import { R8D2308, r8d2308Of, r8d2308Line, r8d2308Level, isR8D2308, r8d2308Ids } from '../shared/social/npcR8d2308'

describe('NPC 沉稳魂', () => {
  it('每人都有沉稳魂记录', () => {
    for (const key of Object.keys(R8D2308)) {
      const v = r8d2308Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2308Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2308)[0]
    const v = r8d2308Of(key)!
    v.text = '污染'
    expect(r8d2308Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2308Of(bad)).toBeNull()
      expect(r8d2308Line(bad)).toBe('')
      expect(r8d2308Level(bad)).toBe(0)
      expect(isR8D2308(bad)).toBe(false)
    }
  })

  it('r8d2308Ids 与表键一致', () => {
    expect(r8d2308Ids()).toEqual(Object.keys(R8D2308))
  })

  it('r8d2308Level / isR8D2308 一致', () => {
    for (const key of Object.keys(R8D2308)) expect(r8d2308Level(key)).toBe(r8d2308Of(key)!.level)
    const hit = Object.keys(R8D2308).find((k) => r8d2308Level(k) >= 3)!
    expect(isR8D2308(hit)).toBe(true)
    expect(isR8D2308('nope')).toBe(false)
  })

  it('r8d2308Line 含文字', () => {
    const key = Object.keys(R8D2308)[0]
    expect(r8d2308Line(key)).toContain(r8d2308Of(key)!.text)
  })
})
