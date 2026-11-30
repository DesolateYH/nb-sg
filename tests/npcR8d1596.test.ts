import { describe, it, expect } from 'vitest'
import { R8D1596, r8d1596Of, r8d1596Line, r8d1596Level, isR8D1596, r8d1596Ids } from '../shared/social/npcR8d1596'

describe('NPC 专心见', () => {
  it('每人都有专心见记录', () => {
    for (const key of Object.keys(R8D1596)) {
      const v = r8d1596Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1596Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1596)[0]
    const v = r8d1596Of(key)!
    v.text = '污染'
    expect(r8d1596Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1596Of(bad)).toBeNull()
      expect(r8d1596Line(bad)).toBe('')
      expect(r8d1596Level(bad)).toBe(0)
      expect(isR8D1596(bad)).toBe(false)
    }
  })

  it('r8d1596Ids 与表键一致', () => {
    expect(r8d1596Ids()).toEqual(Object.keys(R8D1596))
  })

  it('r8d1596Level / isR8D1596 一致', () => {
    for (const key of Object.keys(R8D1596)) expect(r8d1596Level(key)).toBe(r8d1596Of(key)!.level)
    const hit = Object.keys(R8D1596).find((k) => r8d1596Level(k) >= 1)!
    expect(isR8D1596(hit)).toBe(true)
    expect(isR8D1596('nope')).toBe(false)
  })

  it('r8d1596Line 含文字', () => {
    const key = Object.keys(R8D1596)[0]
    expect(r8d1596Line(key)).toContain(r8d1596Of(key)!.text)
  })
})
