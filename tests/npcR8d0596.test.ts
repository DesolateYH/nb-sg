import { describe, it, expect } from 'vitest'
import { R8D0596, r8d0596Of, r8d0596Line, r8d0596Level, isR8D0596, r8d0596Ids } from '../shared/social/npcR8d0596'

describe('NPC 专心神', () => {
  it('每人都有专心神记录', () => {
    for (const key of Object.keys(R8D0596)) {
      const v = r8d0596Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0596Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0596)[0]
    const v = r8d0596Of(key)!
    v.text = '污染'
    expect(r8d0596Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0596Of(bad)).toBeNull()
      expect(r8d0596Line(bad)).toBe('')
      expect(r8d0596Level(bad)).toBe(0)
      expect(isR8D0596(bad)).toBe(false)
    }
  })

  it('r8d0596Ids 与表键一致', () => {
    expect(r8d0596Ids()).toEqual(Object.keys(R8D0596))
  })

  it('r8d0596Level / isR8D0596 一致', () => {
    for (const key of Object.keys(R8D0596)) expect(r8d0596Level(key)).toBe(r8d0596Of(key)!.level)
    const hit = Object.keys(R8D0596).find((k) => r8d0596Level(k) >= 1)!
    expect(isR8D0596(hit)).toBe(true)
    expect(isR8D0596('nope')).toBe(false)
  })

  it('r8d0596Line 含文字', () => {
    const key = Object.keys(R8D0596)[0]
    expect(r8d0596Line(key)).toContain(r8d0596Of(key)!.text)
  })
})
