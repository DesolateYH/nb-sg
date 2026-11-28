import { describe, it, expect } from 'vitest'
import { R8D0252, r8d0252Of, r8d0252Line, r8d0252Level, isR8D0252, r8d0252Ids } from '../shared/social/npcR8d0252'

describe('NPC 耿直性', () => {
  it('每人都有耿直性记录', () => {
    for (const key of Object.keys(R8D0252)) {
      const v = r8d0252Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0252Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0252)[0]
    const v = r8d0252Of(key)!
    v.text = '污染'
    expect(r8d0252Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0252Of(bad)).toBeNull()
      expect(r8d0252Line(bad)).toBe('')
      expect(r8d0252Level(bad)).toBe(0)
      expect(isR8D0252(bad)).toBe(false)
    }
  })

  it('r8d0252Ids 与表键一致', () => {
    expect(r8d0252Ids()).toEqual(Object.keys(R8D0252))
  })

  it('r8d0252Level / isR8D0252 一致', () => {
    for (const key of Object.keys(R8D0252)) expect(r8d0252Level(key)).toBe(r8d0252Of(key)!.level)
    const hit = Object.keys(R8D0252).find((k) => r8d0252Level(k) >= 2)!
    expect(isR8D0252(hit)).toBe(true)
    expect(isR8D0252('nope')).toBe(false)
  })

  it('r8d0252Line 含文字', () => {
    const key = Object.keys(R8D0252)[0]
    expect(r8d0252Line(key)).toContain(r8d0252Of(key)!.text)
  })
})
