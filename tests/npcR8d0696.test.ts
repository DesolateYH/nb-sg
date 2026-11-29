import { describe, it, expect } from 'vitest'
import { R8D0696, r8d0696Of, r8d0696Line, r8d0696Level, isR8D0696, r8d0696Ids } from '../shared/social/npcR8d0696'

describe('NPC 专心韵', () => {
  it('每人都有专心韵记录', () => {
    for (const key of Object.keys(R8D0696)) {
      const v = r8d0696Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0696Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0696)[0]
    const v = r8d0696Of(key)!
    v.text = '污染'
    expect(r8d0696Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0696Of(bad)).toBeNull()
      expect(r8d0696Line(bad)).toBe('')
      expect(r8d0696Level(bad)).toBe(0)
      expect(isR8D0696(bad)).toBe(false)
    }
  })

  it('r8d0696Ids 与表键一致', () => {
    expect(r8d0696Ids()).toEqual(Object.keys(R8D0696))
  })

  it('r8d0696Level / isR8D0696 一致', () => {
    for (const key of Object.keys(R8D0696)) expect(r8d0696Level(key)).toBe(r8d0696Of(key)!.level)
    const hit = Object.keys(R8D0696).find((k) => r8d0696Level(k) >= 1)!
    expect(isR8D0696(hit)).toBe(true)
    expect(isR8D0696('nope')).toBe(false)
  })

  it('r8d0696Line 含文字', () => {
    const key = Object.keys(R8D0696)[0]
    expect(r8d0696Line(key)).toContain(r8d0696Of(key)!.text)
  })
})
