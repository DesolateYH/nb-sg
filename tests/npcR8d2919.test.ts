import { describe, it, expect } from 'vitest'
import { R8D2919, r8d2919Of, r8d2919Line, r8d2919Level, isR8D2919, r8d2919Ids } from '../shared/social/npcR8d2919'

describe('NPC 勤快穆', () => {
  it('每人都有勤快穆记录', () => {
    for (const key of Object.keys(R8D2919)) {
      const v = r8d2919Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2919Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2919)[0]
    const v = r8d2919Of(key)!
    v.text = '污染'
    expect(r8d2919Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2919Of(bad)).toBeNull()
      expect(r8d2919Line(bad)).toBe('')
      expect(r8d2919Level(bad)).toBe(0)
      expect(isR8D2919(bad)).toBe(false)
    }
  })

  it('r8d2919Ids 与表键一致', () => {
    expect(r8d2919Ids()).toEqual(Object.keys(R8D2919))
  })

  it('r8d2919Level / isR8D2919 一致', () => {
    for (const key of Object.keys(R8D2919)) expect(r8d2919Level(key)).toBe(r8d2919Of(key)!.level)
    const hit = Object.keys(R8D2919).find((k) => r8d2919Level(k) >= 4)!
    expect(isR8D2919(hit)).toBe(true)
    expect(isR8D2919('nope')).toBe(false)
  })

  it('r8d2919Line 含文字', () => {
    const key = Object.keys(R8D2919)[0]
    expect(r8d2919Line(key)).toContain(r8d2919Of(key)!.text)
  })
})
