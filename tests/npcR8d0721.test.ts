import { describe, it, expect } from 'vitest'
import { R8D0721, r8d0721Of, r8d0721Line, r8d0721Level, isR8D0721, r8d0721Ids } from '../shared/social/npcR8d0721'

describe('NPC 认真骨', () => {
  it('每人都有认真骨记录', () => {
    for (const key of Object.keys(R8D0721)) {
      const v = r8d0721Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0721Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0721)[0]
    const v = r8d0721Of(key)!
    v.text = '污染'
    expect(r8d0721Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0721Of(bad)).toBeNull()
      expect(r8d0721Line(bad)).toBe('')
      expect(r8d0721Level(bad)).toBe(0)
      expect(isR8D0721(bad)).toBe(false)
    }
  })

  it('r8d0721Ids 与表键一致', () => {
    expect(r8d0721Ids()).toEqual(Object.keys(R8D0721))
  })

  it('r8d0721Level / isR8D0721 一致', () => {
    for (const key of Object.keys(R8D0721)) expect(r8d0721Level(key)).toBe(r8d0721Of(key)!.level)
    const hit = Object.keys(R8D0721).find((k) => r8d0721Level(k) >= 1)!
    expect(isR8D0721(hit)).toBe(true)
    expect(isR8D0721('nope')).toBe(false)
  })

  it('r8d0721Line 含文字', () => {
    const key = Object.keys(R8D0721)[0]
    expect(r8d0721Line(key)).toContain(r8d0721Of(key)!.text)
  })
})
