import { describe, it, expect } from 'vitest'
import { R8D2055, r8d2055Of, r8d2055Line, r8d2055Level, isR8D2055, r8d2055Ids } from '../shared/social/npcR8d2055'

describe('NPC 侠义风', () => {
  it('每人都有侠义风记录', () => {
    for (const key of Object.keys(R8D2055)) {
      const v = r8d2055Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2055Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2055)[0]
    const v = r8d2055Of(key)!
    v.text = '污染'
    expect(r8d2055Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2055Of(bad)).toBeNull()
      expect(r8d2055Line(bad)).toBe('')
      expect(r8d2055Level(bad)).toBe(0)
      expect(isR8D2055(bad)).toBe(false)
    }
  })

  it('r8d2055Ids 与表键一致', () => {
    expect(r8d2055Ids()).toEqual(Object.keys(R8D2055))
  })

  it('r8d2055Level / isR8D2055 一致', () => {
    for (const key of Object.keys(R8D2055)) expect(r8d2055Level(key)).toBe(r8d2055Of(key)!.level)
    const hit = Object.keys(R8D2055).find((k) => r8d2055Level(k) >= 5)!
    expect(isR8D2055(hit)).toBe(true)
    expect(isR8D2055('nope')).toBe(false)
  })

  it('r8d2055Line 含文字', () => {
    const key = Object.keys(R8D2055)[0]
    expect(r8d2055Line(key)).toContain(r8d2055Of(key)!.text)
  })
})
