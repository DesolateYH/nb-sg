import { describe, it, expect } from 'vitest'
import { R8D1308, r8d1308Of, r8d1308Line, r8d1308Level, isR8D1308, r8d1308Ids } from '../shared/social/npcR8d1308'

describe('NPC 沉稳念', () => {
  it('每人都有沉稳念记录', () => {
    for (const key of Object.keys(R8D1308)) {
      const v = r8d1308Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1308Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1308)[0]
    const v = r8d1308Of(key)!
    v.text = '污染'
    expect(r8d1308Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1308Of(bad)).toBeNull()
      expect(r8d1308Line(bad)).toBe('')
      expect(r8d1308Level(bad)).toBe(0)
      expect(isR8D1308(bad)).toBe(false)
    }
  })

  it('r8d1308Ids 与表键一致', () => {
    expect(r8d1308Ids()).toEqual(Object.keys(R8D1308))
  })

  it('r8d1308Level / isR8D1308 一致', () => {
    for (const key of Object.keys(R8D1308)) expect(r8d1308Level(key)).toBe(r8d1308Of(key)!.level)
    const hit = Object.keys(R8D1308).find((k) => r8d1308Level(k) >= 3)!
    expect(isR8D1308(hit)).toBe(true)
    expect(isR8D1308('nope')).toBe(false)
  })

  it('r8d1308Line 含文字', () => {
    const key = Object.keys(R8D1308)[0]
    expect(r8d1308Line(key)).toContain(r8d1308Of(key)!.text)
  })
})
