import { describe, it, expect } from 'vitest'
import { R8D0849, r8d0849Of, r8d0849Line, r8d0849Level, isR8D0849, r8d0849Ids } from '../shared/social/npcR8d0849'

describe('NPC 圆滑胆', () => {
  it('每人都有圆滑胆记录', () => {
    for (const key of Object.keys(R8D0849)) {
      const v = r8d0849Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0849Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0849)[0]
    const v = r8d0849Of(key)!
    v.text = '污染'
    expect(r8d0849Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0849Of(bad)).toBeNull()
      expect(r8d0849Line(bad)).toBe('')
      expect(r8d0849Level(bad)).toBe(0)
      expect(isR8D0849(bad)).toBe(false)
    }
  })

  it('r8d0849Ids 与表键一致', () => {
    expect(r8d0849Ids()).toEqual(Object.keys(R8D0849))
  })

  it('r8d0849Level / isR8D0849 一致', () => {
    for (const key of Object.keys(R8D0849)) expect(r8d0849Level(key)).toBe(r8d0849Of(key)!.level)
    const hit = Object.keys(R8D0849).find((k) => r8d0849Level(k) >= 4)!
    expect(isR8D0849(hit)).toBe(true)
    expect(isR8D0849('nope')).toBe(false)
  })

  it('r8d0849Line 含文字', () => {
    const key = Object.keys(R8D0849)[0]
    expect(r8d0849Line(key)).toContain(r8d0849Of(key)!.text)
  })
})
