import { describe, it, expect } from 'vitest'
import { R8D2157, r8d2157Of, r8d2157Line, r8d2157Level, isR8D2157, r8d2157Ids } from '../shared/social/npcR8d2157'

describe('NPC 慈悲姿', () => {
  it('每人都有慈悲姿记录', () => {
    for (const key of Object.keys(R8D2157)) {
      const v = r8d2157Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2157Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2157)[0]
    const v = r8d2157Of(key)!
    v.text = '污染'
    expect(r8d2157Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2157Of(bad)).toBeNull()
      expect(r8d2157Line(bad)).toBe('')
      expect(r8d2157Level(bad)).toBe(0)
      expect(isR8D2157(bad)).toBe(false)
    }
  })

  it('r8d2157Ids 与表键一致', () => {
    expect(r8d2157Ids()).toEqual(Object.keys(R8D2157))
  })

  it('r8d2157Level / isR8D2157 一致', () => {
    for (const key of Object.keys(R8D2157)) expect(r8d2157Level(key)).toBe(r8d2157Of(key)!.level)
    const hit = Object.keys(R8D2157).find((k) => r8d2157Level(k) >= 2)!
    expect(isR8D2157(hit)).toBe(true)
    expect(isR8D2157('nope')).toBe(false)
  })

  it('r8d2157Line 含文字', () => {
    const key = Object.keys(R8D2157)[0]
    expect(r8d2157Line(key)).toContain(r8d2157Of(key)!.text)
  })
})
