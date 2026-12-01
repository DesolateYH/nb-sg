import { describe, it, expect } from 'vitest'
import { R8D2429, r8d2429Of, r8d2429Line, r8d2429Level, isR8D2429, r8d2429Ids } from '../shared/social/npcR8d2429'

describe('NPC 忠厚魄', () => {
  it('每人都有忠厚魄记录', () => {
    for (const key of Object.keys(R8D2429)) {
      const v = r8d2429Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2429Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2429)[0]
    const v = r8d2429Of(key)!
    v.text = '污染'
    expect(r8d2429Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2429Of(bad)).toBeNull()
      expect(r8d2429Line(bad)).toBe('')
      expect(r8d2429Level(bad)).toBe(0)
      expect(isR8D2429(bad)).toBe(false)
    }
  })

  it('r8d2429Ids 与表键一致', () => {
    expect(r8d2429Ids()).toEqual(Object.keys(R8D2429))
  })

  it('r8d2429Level / isR8D2429 一致', () => {
    for (const key of Object.keys(R8D2429)) expect(r8d2429Level(key)).toBe(r8d2429Of(key)!.level)
    const hit = Object.keys(R8D2429).find((k) => r8d2429Level(k) >= 4)!
    expect(isR8D2429(hit)).toBe(true)
    expect(isR8D2429('nope')).toBe(false)
  })

  it('r8d2429Line 含文字', () => {
    const key = Object.keys(R8D2429)[0]
    expect(r8d2429Line(key)).toContain(r8d2429Of(key)!.text)
  })
})
