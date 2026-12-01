import { describe, it, expect } from 'vitest'
import { R8D2996, r8d2996Of, r8d2996Line, r8d2996Level, isR8D2996, r8d2996Ids } from '../shared/social/npcR8d2996'

describe('NPC 专心穆', () => {
  it('每人都有专心穆记录', () => {
    for (const key of Object.keys(R8D2996)) {
      const v = r8d2996Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2996Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2996)[0]
    const v = r8d2996Of(key)!
    v.text = '污染'
    expect(r8d2996Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2996Of(bad)).toBeNull()
      expect(r8d2996Line(bad)).toBe('')
      expect(r8d2996Level(bad)).toBe(0)
      expect(isR8D2996(bad)).toBe(false)
    }
  })

  it('r8d2996Ids 与表键一致', () => {
    expect(r8d2996Ids()).toEqual(Object.keys(R8D2996))
  })

  it('r8d2996Level / isR8D2996 一致', () => {
    for (const key of Object.keys(R8D2996)) expect(r8d2996Level(key)).toBe(r8d2996Of(key)!.level)
    const hit = Object.keys(R8D2996).find((k) => r8d2996Level(k) >= 1)!
    expect(isR8D2996(hit)).toBe(true)
    expect(isR8D2996('nope')).toBe(false)
  })

  it('r8d2996Line 含文字', () => {
    const key = Object.keys(R8D2996)[0]
    expect(r8d2996Line(key)).toContain(r8d2996Of(key)!.text)
  })
})
