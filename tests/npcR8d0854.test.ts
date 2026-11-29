import { describe, it, expect } from 'vitest'
import { R8D0854, r8d0854Of, r8d0854Line, r8d0854Level, isR8D0854, r8d0854Ids } from '../shared/social/npcR8d0854'

describe('NPC 仗义胆', () => {
  it('每人都有仗义胆记录', () => {
    for (const key of Object.keys(R8D0854)) {
      const v = r8d0854Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0854Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0854)[0]
    const v = r8d0854Of(key)!
    v.text = '污染'
    expect(r8d0854Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0854Of(bad)).toBeNull()
      expect(r8d0854Line(bad)).toBe('')
      expect(r8d0854Level(bad)).toBe(0)
      expect(isR8D0854(bad)).toBe(false)
    }
  })

  it('r8d0854Ids 与表键一致', () => {
    expect(r8d0854Ids()).toEqual(Object.keys(R8D0854))
  })

  it('r8d0854Level / isR8D0854 一致', () => {
    for (const key of Object.keys(R8D0854)) expect(r8d0854Level(key)).toBe(r8d0854Of(key)!.level)
    const hit = Object.keys(R8D0854).find((k) => r8d0854Level(k) >= 4)!
    expect(isR8D0854(hit)).toBe(true)
    expect(isR8D0854('nope')).toBe(false)
  })

  it('r8d0854Line 含文字', () => {
    const key = Object.keys(R8D0854)[0]
    expect(r8d0854Line(key)).toContain(r8d0854Of(key)!.text)
  })
})
