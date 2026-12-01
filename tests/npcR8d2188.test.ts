import { describe, it, expect } from 'vitest'
import { R8D2188, r8d2188Of, r8d2188Line, r8d2188Level, isR8D2188, r8d2188Ids } from '../shared/social/npcR8d2188'

describe('NPC 清白姿', () => {
  it('每人都有清白姿记录', () => {
    for (const key of Object.keys(R8D2188)) {
      const v = r8d2188Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2188Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2188)[0]
    const v = r8d2188Of(key)!
    v.text = '污染'
    expect(r8d2188Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2188Of(bad)).toBeNull()
      expect(r8d2188Line(bad)).toBe('')
      expect(r8d2188Level(bad)).toBe(0)
      expect(isR8D2188(bad)).toBe(false)
    }
  })

  it('r8d2188Ids 与表键一致', () => {
    expect(r8d2188Ids()).toEqual(Object.keys(R8D2188))
  })

  it('r8d2188Level / isR8D2188 一致', () => {
    for (const key of Object.keys(R8D2188)) expect(r8d2188Level(key)).toBe(r8d2188Of(key)!.level)
    const hit = Object.keys(R8D2188).find((k) => r8d2188Level(k) >= 3)!
    expect(isR8D2188(hit)).toBe(true)
    expect(isR8D2188('nope')).toBe(false)
  })

  it('r8d2188Line 含文字', () => {
    const key = Object.keys(R8D2188)[0]
    expect(r8d2188Line(key)).toContain(r8d2188Of(key)!.text)
  })
})
