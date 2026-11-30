import { describe, it, expect } from 'vitest'
import { R8D1696, r8d1696Of, r8d1696Line, r8d1696Level, isR8D1696, r8d1696Ids } from '../shared/social/npcR8d1696'

describe('NPC 专心识', () => {
  it('每人都有专心识记录', () => {
    for (const key of Object.keys(R8D1696)) {
      const v = r8d1696Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1696Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1696)[0]
    const v = r8d1696Of(key)!
    v.text = '污染'
    expect(r8d1696Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1696Of(bad)).toBeNull()
      expect(r8d1696Line(bad)).toBe('')
      expect(r8d1696Level(bad)).toBe(0)
      expect(isR8D1696(bad)).toBe(false)
    }
  })

  it('r8d1696Ids 与表键一致', () => {
    expect(r8d1696Ids()).toEqual(Object.keys(R8D1696))
  })

  it('r8d1696Level / isR8D1696 一致', () => {
    for (const key of Object.keys(R8D1696)) expect(r8d1696Level(key)).toBe(r8d1696Of(key)!.level)
    const hit = Object.keys(R8D1696).find((k) => r8d1696Level(k) >= 1)!
    expect(isR8D1696(hit)).toBe(true)
    expect(isR8D1696('nope')).toBe(false)
  })

  it('r8d1696Line 含文字', () => {
    const key = Object.keys(R8D1696)[0]
    expect(r8d1696Line(key)).toContain(r8d1696Of(key)!.text)
  })
})
