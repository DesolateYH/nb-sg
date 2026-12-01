import { describe, it, expect } from 'vitest'
import { R8D2721, r8d2721Of, r8d2721Line, r8d2721Level, isR8D2721, r8d2721Ids } from '../shared/social/npcR8d2721'

describe('NPC 认真朗', () => {
  it('每人都有认真朗记录', () => {
    for (const key of Object.keys(R8D2721)) {
      const v = r8d2721Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2721Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2721)[0]
    const v = r8d2721Of(key)!
    v.text = '污染'
    expect(r8d2721Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2721Of(bad)).toBeNull()
      expect(r8d2721Line(bad)).toBe('')
      expect(r8d2721Level(bad)).toBe(0)
      expect(isR8D2721(bad)).toBe(false)
    }
  })

  it('r8d2721Ids 与表键一致', () => {
    expect(r8d2721Ids()).toEqual(Object.keys(R8D2721))
  })

  it('r8d2721Level / isR8D2721 一致', () => {
    for (const key of Object.keys(R8D2721)) expect(r8d2721Level(key)).toBe(r8d2721Of(key)!.level)
    const hit = Object.keys(R8D2721).find((k) => r8d2721Level(k) >= 1)!
    expect(isR8D2721(hit)).toBe(true)
    expect(isR8D2721('nope')).toBe(false)
  })

  it('r8d2721Line 含文字', () => {
    const key = Object.keys(R8D2721)[0]
    expect(r8d2721Line(key)).toContain(r8d2721Of(key)!.text)
  })
})
