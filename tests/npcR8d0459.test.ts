import { describe, it, expect } from 'vitest'
import { R8D0459, r8d0459Of, r8d0459Line, r8d0459Level, isR8D0459, r8d0459Ids } from '../shared/social/npcR8d0459'

describe('NPC 纯真气', () => {
  it('每人都有纯真气记录', () => {
    for (const key of Object.keys(R8D0459)) {
      const v = r8d0459Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0459Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0459)[0]
    const v = r8d0459Of(key)!
    v.text = '污染'
    expect(r8d0459Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0459Of(bad)).toBeNull()
      expect(r8d0459Line(bad)).toBe('')
      expect(r8d0459Level(bad)).toBe(0)
      expect(isR8D0459(bad)).toBe(false)
    }
  })

  it('r8d0459Ids 与表键一致', () => {
    expect(r8d0459Ids()).toEqual(Object.keys(R8D0459))
  })

  it('r8d0459Level / isR8D0459 一致', () => {
    for (const key of Object.keys(R8D0459)) expect(r8d0459Level(key)).toBe(r8d0459Of(key)!.level)
    const hit = Object.keys(R8D0459).find((k) => r8d0459Level(k) >= 4)!
    expect(isR8D0459(hit)).toBe(true)
    expect(isR8D0459('nope')).toBe(false)
  })

  it('r8d0459Line 含文字', () => {
    const key = Object.keys(R8D0459)[0]
    expect(r8d0459Line(key)).toContain(r8d0459Of(key)!.text)
  })
})
