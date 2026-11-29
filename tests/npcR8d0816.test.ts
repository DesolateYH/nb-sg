import { describe, it, expect } from 'vitest'
import { R8D0816, r8d0816Of, r8d0816Line, r8d0816Level, isR8D0816, r8d0816Ids } from '../shared/social/npcR8d0816'

describe('NPC 倔强胆', () => {
  it('每人都有倔强胆记录', () => {
    for (const key of Object.keys(R8D0816)) {
      const v = r8d0816Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0816Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0816)[0]
    const v = r8d0816Of(key)!
    v.text = '污染'
    expect(r8d0816Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0816Of(bad)).toBeNull()
      expect(r8d0816Line(bad)).toBe('')
      expect(r8d0816Level(bad)).toBe(0)
      expect(isR8D0816(bad)).toBe(false)
    }
  })

  it('r8d0816Ids 与表键一致', () => {
    expect(r8d0816Ids()).toEqual(Object.keys(R8D0816))
  })

  it('r8d0816Level / isR8D0816 一致', () => {
    for (const key of Object.keys(R8D0816)) expect(r8d0816Level(key)).toBe(r8d0816Of(key)!.level)
    const hit = Object.keys(R8D0816).find((k) => r8d0816Level(k) >= 1)!
    expect(isR8D0816(hit)).toBe(true)
    expect(isR8D0816('nope')).toBe(false)
  })

  it('r8d0816Line 含文字', () => {
    const key = Object.keys(R8D0816)[0]
    expect(r8d0816Line(key)).toContain(r8d0816Of(key)!.text)
  })
})
