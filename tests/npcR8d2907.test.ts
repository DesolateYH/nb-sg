import { describe, it, expect } from 'vitest'
import { R8D2907, r8d2907Of, r8d2907Line, r8d2907Level, isR8D2907, r8d2907Ids } from '../shared/social/npcR8d2907'

describe('NPC 坚毅穆', () => {
  it('每人都有坚毅穆记录', () => {
    for (const key of Object.keys(R8D2907)) {
      const v = r8d2907Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2907Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2907)[0]
    const v = r8d2907Of(key)!
    v.text = '污染'
    expect(r8d2907Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2907Of(bad)).toBeNull()
      expect(r8d2907Line(bad)).toBe('')
      expect(r8d2907Level(bad)).toBe(0)
      expect(isR8D2907(bad)).toBe(false)
    }
  })

  it('r8d2907Ids 与表键一致', () => {
    expect(r8d2907Ids()).toEqual(Object.keys(R8D2907))
  })

  it('r8d2907Level / isR8D2907 一致', () => {
    for (const key of Object.keys(R8D2907)) expect(r8d2907Level(key)).toBe(r8d2907Of(key)!.level)
    const hit = Object.keys(R8D2907).find((k) => r8d2907Level(k) >= 2)!
    expect(isR8D2907(hit)).toBe(true)
    expect(isR8D2907('nope')).toBe(false)
  })

  it('r8d2907Line 含文字', () => {
    const key = Object.keys(R8D2907)[0]
    expect(r8d2907Line(key)).toContain(r8d2907Of(key)!.text)
  })
})
