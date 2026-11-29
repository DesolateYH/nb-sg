import { describe, it, expect } from 'vitest'
import { R8D0919, r8d0919Of, r8d0919Line, r8d0919Level, isR8D0919, r8d0919Ids } from '../shared/social/npcR8d0919'

describe('NPC 勤快锋', () => {
  it('每人都有勤快锋记录', () => {
    for (const key of Object.keys(R8D0919)) {
      const v = r8d0919Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0919Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0919)[0]
    const v = r8d0919Of(key)!
    v.text = '污染'
    expect(r8d0919Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0919Of(bad)).toBeNull()
      expect(r8d0919Line(bad)).toBe('')
      expect(r8d0919Level(bad)).toBe(0)
      expect(isR8D0919(bad)).toBe(false)
    }
  })

  it('r8d0919Ids 与表键一致', () => {
    expect(r8d0919Ids()).toEqual(Object.keys(R8D0919))
  })

  it('r8d0919Level / isR8D0919 一致', () => {
    for (const key of Object.keys(R8D0919)) expect(r8d0919Level(key)).toBe(r8d0919Of(key)!.level)
    const hit = Object.keys(R8D0919).find((k) => r8d0919Level(k) >= 4)!
    expect(isR8D0919(hit)).toBe(true)
    expect(isR8D0919('nope')).toBe(false)
  })

  it('r8d0919Line 含文字', () => {
    const key = Object.keys(R8D0919)[0]
    expect(r8d0919Line(key)).toContain(r8d0919Of(key)!.text)
  })
})
