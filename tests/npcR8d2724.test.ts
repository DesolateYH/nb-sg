import { describe, it, expect } from 'vitest'
import { R8D2724, r8d2724Of, r8d2724Line, r8d2724Level, isR8D2724, r8d2724Ids } from '../shared/social/npcR8d2724'

describe('NPC 细心朗', () => {
  it('每人都有细心朗记录', () => {
    for (const key of Object.keys(R8D2724)) {
      const v = r8d2724Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2724Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2724)[0]
    const v = r8d2724Of(key)!
    v.text = '污染'
    expect(r8d2724Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2724Of(bad)).toBeNull()
      expect(r8d2724Line(bad)).toBe('')
      expect(r8d2724Level(bad)).toBe(0)
      expect(isR8D2724(bad)).toBe(false)
    }
  })

  it('r8d2724Ids 与表键一致', () => {
    expect(r8d2724Ids()).toEqual(Object.keys(R8D2724))
  })

  it('r8d2724Level / isR8D2724 一致', () => {
    for (const key of Object.keys(R8D2724)) expect(r8d2724Level(key)).toBe(r8d2724Of(key)!.level)
    const hit = Object.keys(R8D2724).find((k) => r8d2724Level(k) >= 4)!
    expect(isR8D2724(hit)).toBe(true)
    expect(isR8D2724('nope')).toBe(false)
  })

  it('r8d2724Line 含文字', () => {
    const key = Object.keys(R8D2724)[0]
    expect(r8d2724Line(key)).toContain(r8d2724Of(key)!.text)
  })
})
