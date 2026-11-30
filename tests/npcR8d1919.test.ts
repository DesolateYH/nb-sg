import { describe, it, expect } from 'vitest'
import { R8D1919, r8d1919Of, r8d1919Line, r8d1919Level, isR8D1919, r8d1919Ids } from '../shared/social/npcR8d1919'

describe('NPC 勤快怀', () => {
  it('每人都有勤快怀记录', () => {
    for (const key of Object.keys(R8D1919)) {
      const v = r8d1919Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1919Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1919)[0]
    const v = r8d1919Of(key)!
    v.text = '污染'
    expect(r8d1919Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1919Of(bad)).toBeNull()
      expect(r8d1919Line(bad)).toBe('')
      expect(r8d1919Level(bad)).toBe(0)
      expect(isR8D1919(bad)).toBe(false)
    }
  })

  it('r8d1919Ids 与表键一致', () => {
    expect(r8d1919Ids()).toEqual(Object.keys(R8D1919))
  })

  it('r8d1919Level / isR8D1919 一致', () => {
    for (const key of Object.keys(R8D1919)) expect(r8d1919Level(key)).toBe(r8d1919Of(key)!.level)
    const hit = Object.keys(R8D1919).find((k) => r8d1919Level(k) >= 4)!
    expect(isR8D1919(hit)).toBe(true)
    expect(isR8D1919('nope')).toBe(false)
  })

  it('r8d1919Line 含文字', () => {
    const key = Object.keys(R8D1919)[0]
    expect(r8d1919Line(key)).toContain(r8d1919Of(key)!.text)
  })
})
