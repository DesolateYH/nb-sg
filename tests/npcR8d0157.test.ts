import { describe, it, expect } from 'vitest'
import { R8D0157, r8d0157Of, r8d0157Line, r8d0157Level, isR8D0157, r8d0157Ids } from '../shared/social/npcR8d0157'

describe('NPC 慈悲感', () => {
  it('每人都有慈悲感记录', () => {
    for (const key of Object.keys(R8D0157)) {
      const v = r8d0157Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0157Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0157)[0]
    const v = r8d0157Of(key)!
    v.text = '污染'
    expect(r8d0157Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0157Of(bad)).toBeNull()
      expect(r8d0157Line(bad)).toBe('')
      expect(r8d0157Level(bad)).toBe(0)
      expect(isR8D0157(bad)).toBe(false)
    }
  })

  it('r8d0157Ids 与表键一致', () => {
    expect(r8d0157Ids()).toEqual(Object.keys(R8D0157))
  })

  it('r8d0157Level / isR8D0157 一致', () => {
    for (const key of Object.keys(R8D0157)) expect(r8d0157Level(key)).toBe(r8d0157Of(key)!.level)
    const hit = Object.keys(R8D0157).find((k) => r8d0157Level(k) >= 2)!
    expect(isR8D0157(hit)).toBe(true)
    expect(isR8D0157('nope')).toBe(false)
  })

  it('r8d0157Line 含文字', () => {
    const key = Object.keys(R8D0157)[0]
    expect(r8d0157Line(key)).toContain(r8d0157Of(key)!.text)
  })
})
