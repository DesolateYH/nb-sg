import { describe, it, expect } from 'vitest'
import { R8D2531, r8d2531Of, r8d2531Line, r8d2531Level, isR8D2531, r8d2531Ids } from '../shared/social/npcR8d2531'

describe('NPC 热忱锐', () => {
  it('每人都有热忱锐记录', () => {
    for (const key of Object.keys(R8D2531)) {
      const v = r8d2531Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2531Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2531)[0]
    const v = r8d2531Of(key)!
    v.text = '污染'
    expect(r8d2531Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2531Of(bad)).toBeNull()
      expect(r8d2531Line(bad)).toBe('')
      expect(r8d2531Level(bad)).toBe(0)
      expect(isR8D2531(bad)).toBe(false)
    }
  })

  it('r8d2531Ids 与表键一致', () => {
    expect(r8d2531Ids()).toEqual(Object.keys(R8D2531))
  })

  it('r8d2531Level / isR8D2531 一致', () => {
    for (const key of Object.keys(R8D2531)) expect(r8d2531Level(key)).toBe(r8d2531Of(key)!.level)
    const hit = Object.keys(R8D2531).find((k) => r8d2531Level(k) >= 1)!
    expect(isR8D2531(hit)).toBe(true)
    expect(isR8D2531('nope')).toBe(false)
  })

  it('r8d2531Line 含文字', () => {
    const key = Object.keys(R8D2531)[0]
    expect(r8d2531Line(key)).toContain(r8d2531Of(key)!.text)
  })
})
