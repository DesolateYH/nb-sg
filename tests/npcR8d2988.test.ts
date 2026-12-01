import { describe, it, expect } from 'vitest'
import { R8D2988, r8d2988Of, r8d2988Line, r8d2988Level, isR8D2988, r8d2988Ids } from '../shared/social/npcR8d2988'

describe('NPC 清白穆', () => {
  it('每人都有清白穆记录', () => {
    for (const key of Object.keys(R8D2988)) {
      const v = r8d2988Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2988Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2988)[0]
    const v = r8d2988Of(key)!
    v.text = '污染'
    expect(r8d2988Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2988Of(bad)).toBeNull()
      expect(r8d2988Line(bad)).toBe('')
      expect(r8d2988Level(bad)).toBe(0)
      expect(isR8D2988(bad)).toBe(false)
    }
  })

  it('r8d2988Ids 与表键一致', () => {
    expect(r8d2988Ids()).toEqual(Object.keys(R8D2988))
  })

  it('r8d2988Level / isR8D2988 一致', () => {
    for (const key of Object.keys(R8D2988)) expect(r8d2988Level(key)).toBe(r8d2988Of(key)!.level)
    const hit = Object.keys(R8D2988).find((k) => r8d2988Level(k) >= 3)!
    expect(isR8D2988(hit)).toBe(true)
    expect(isR8D2988('nope')).toBe(false)
  })

  it('r8d2988Line 含文字', () => {
    const key = Object.keys(R8D2988)[0]
    expect(r8d2988Line(key)).toContain(r8d2988Of(key)!.text)
  })
})
