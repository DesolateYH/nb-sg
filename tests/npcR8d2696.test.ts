import { describe, it, expect } from 'vitest'
import { R8D2696, r8d2696Of, r8d2696Line, r8d2696Level, isR8D2696, r8d2696Ids } from '../shared/social/npcR8d2696'

describe('NPC 专心韧', () => {
  it('每人都有专心韧记录', () => {
    for (const key of Object.keys(R8D2696)) {
      const v = r8d2696Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2696Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2696)[0]
    const v = r8d2696Of(key)!
    v.text = '污染'
    expect(r8d2696Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2696Of(bad)).toBeNull()
      expect(r8d2696Line(bad)).toBe('')
      expect(r8d2696Level(bad)).toBe(0)
      expect(isR8D2696(bad)).toBe(false)
    }
  })

  it('r8d2696Ids 与表键一致', () => {
    expect(r8d2696Ids()).toEqual(Object.keys(R8D2696))
  })

  it('r8d2696Level / isR8D2696 一致', () => {
    for (const key of Object.keys(R8D2696)) expect(r8d2696Level(key)).toBe(r8d2696Of(key)!.level)
    const hit = Object.keys(R8D2696).find((k) => r8d2696Level(k) >= 1)!
    expect(isR8D2696(hit)).toBe(true)
    expect(isR8D2696('nope')).toBe(false)
  })

  it('r8d2696Line 含文字', () => {
    const key = Object.keys(R8D2696)[0]
    expect(r8d2696Line(key)).toContain(r8d2696Of(key)!.text)
  })
})
