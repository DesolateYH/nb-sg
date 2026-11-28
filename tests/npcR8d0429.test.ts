import { describe, it, expect } from 'vitest'
import { R8D0429, r8d0429Of, r8d0429Line, r8d0429Level, isR8D0429, r8d0429Ids } from '../shared/social/npcR8d0429'

describe('NPC 忠厚气', () => {
  it('每人都有忠厚气记录', () => {
    for (const key of Object.keys(R8D0429)) {
      const v = r8d0429Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0429Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0429)[0]
    const v = r8d0429Of(key)!
    v.text = '污染'
    expect(r8d0429Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0429Of(bad)).toBeNull()
      expect(r8d0429Line(bad)).toBe('')
      expect(r8d0429Level(bad)).toBe(0)
      expect(isR8D0429(bad)).toBe(false)
    }
  })

  it('r8d0429Ids 与表键一致', () => {
    expect(r8d0429Ids()).toEqual(Object.keys(R8D0429))
  })

  it('r8d0429Level / isR8D0429 一致', () => {
    for (const key of Object.keys(R8D0429)) expect(r8d0429Level(key)).toBe(r8d0429Of(key)!.level)
    const hit = Object.keys(R8D0429).find((k) => r8d0429Level(k) >= 4)!
    expect(isR8D0429(hit)).toBe(true)
    expect(isR8D0429('nope')).toBe(false)
  })

  it('r8d0429Line 含文字', () => {
    const key = Object.keys(R8D0429)[0]
    expect(r8d0429Line(key)).toContain(r8d0429Of(key)!.text)
  })
})
