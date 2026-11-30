import { describe, it, expect } from 'vitest'
import { R8D1429, r8d1429Of, r8d1429Line, r8d1429Level, isR8D1429, r8d1429Ids } from '../shared/social/npcR8d1429'

describe('NPC 忠厚思', () => {
  it('每人都有忠厚思记录', () => {
    for (const key of Object.keys(R8D1429)) {
      const v = r8d1429Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1429Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1429)[0]
    const v = r8d1429Of(key)!
    v.text = '污染'
    expect(r8d1429Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1429Of(bad)).toBeNull()
      expect(r8d1429Line(bad)).toBe('')
      expect(r8d1429Level(bad)).toBe(0)
      expect(isR8D1429(bad)).toBe(false)
    }
  })

  it('r8d1429Ids 与表键一致', () => {
    expect(r8d1429Ids()).toEqual(Object.keys(R8D1429))
  })

  it('r8d1429Level / isR8D1429 一致', () => {
    for (const key of Object.keys(R8D1429)) expect(r8d1429Level(key)).toBe(r8d1429Of(key)!.level)
    const hit = Object.keys(R8D1429).find((k) => r8d1429Level(k) >= 4)!
    expect(isR8D1429(hit)).toBe(true)
    expect(isR8D1429('nope')).toBe(false)
  })

  it('r8d1429Line 含文字', () => {
    const key = Object.keys(R8D1429)[0]
    expect(r8d1429Line(key)).toContain(r8d1429Of(key)!.text)
  })
})
