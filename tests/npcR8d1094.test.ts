import { describe, it, expect } from 'vitest'
import { R8D1094, r8d1094Of, r8d1094Line, r8d1094Level, isR8D1094, r8d1094Ids } from '../shared/social/npcR8d1094'

describe('NPC 慷慨志', () => {
  it('每人都有慷慨志记录', () => {
    for (const key of Object.keys(R8D1094)) {
      const v = r8d1094Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1094Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1094)[0]
    const v = r8d1094Of(key)!
    v.text = '污染'
    expect(r8d1094Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1094Of(bad)).toBeNull()
      expect(r8d1094Line(bad)).toBe('')
      expect(r8d1094Level(bad)).toBe(0)
      expect(isR8D1094(bad)).toBe(false)
    }
  })

  it('r8d1094Ids 与表键一致', () => {
    expect(r8d1094Ids()).toEqual(Object.keys(R8D1094))
  })

  it('r8d1094Level / isR8D1094 一致', () => {
    for (const key of Object.keys(R8D1094)) expect(r8d1094Level(key)).toBe(r8d1094Of(key)!.level)
    const hit = Object.keys(R8D1094).find((k) => r8d1094Level(k) >= 4)!
    expect(isR8D1094(hit)).toBe(true)
    expect(isR8D1094('nope')).toBe(false)
  })

  it('r8d1094Line 含文字', () => {
    const key = Object.keys(R8D1094)[0]
    expect(r8d1094Line(key)).toContain(r8d1094Of(key)!.text)
  })
})
