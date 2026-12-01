import { describe, it, expect } from 'vitest'
import { R8D2596, r8d2596Of, r8d2596Line, r8d2596Level, isR8D2596, r8d2596Ids } from '../shared/social/npcR8d2596'

describe('NPC 专心锐', () => {
  it('每人都有专心锐记录', () => {
    for (const key of Object.keys(R8D2596)) {
      const v = r8d2596Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2596Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2596)[0]
    const v = r8d2596Of(key)!
    v.text = '污染'
    expect(r8d2596Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2596Of(bad)).toBeNull()
      expect(r8d2596Line(bad)).toBe('')
      expect(r8d2596Level(bad)).toBe(0)
      expect(isR8D2596(bad)).toBe(false)
    }
  })

  it('r8d2596Ids 与表键一致', () => {
    expect(r8d2596Ids()).toEqual(Object.keys(R8D2596))
  })

  it('r8d2596Level / isR8D2596 一致', () => {
    for (const key of Object.keys(R8D2596)) expect(r8d2596Level(key)).toBe(r8d2596Of(key)!.level)
    const hit = Object.keys(R8D2596).find((k) => r8d2596Level(k) >= 1)!
    expect(isR8D2596(hit)).toBe(true)
    expect(isR8D2596('nope')).toBe(false)
  })

  it('r8d2596Line 含文字', () => {
    const key = Object.keys(R8D2596)[0]
    expect(r8d2596Line(key)).toContain(r8d2596Of(key)!.text)
  })
})
