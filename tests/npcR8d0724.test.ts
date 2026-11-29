import { describe, it, expect } from 'vitest'
import { R8D0724, r8d0724Of, r8d0724Line, r8d0724Level, isR8D0724, r8d0724Ids } from '../shared/social/npcR8d0724'

describe('NPC 细心骨', () => {
  it('每人都有细心骨记录', () => {
    for (const key of Object.keys(R8D0724)) {
      const v = r8d0724Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0724Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0724)[0]
    const v = r8d0724Of(key)!
    v.text = '污染'
    expect(r8d0724Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0724Of(bad)).toBeNull()
      expect(r8d0724Line(bad)).toBe('')
      expect(r8d0724Level(bad)).toBe(0)
      expect(isR8D0724(bad)).toBe(false)
    }
  })

  it('r8d0724Ids 与表键一致', () => {
    expect(r8d0724Ids()).toEqual(Object.keys(R8D0724))
  })

  it('r8d0724Level / isR8D0724 一致', () => {
    for (const key of Object.keys(R8D0724)) expect(r8d0724Level(key)).toBe(r8d0724Of(key)!.level)
    const hit = Object.keys(R8D0724).find((k) => r8d0724Level(k) >= 4)!
    expect(isR8D0724(hit)).toBe(true)
    expect(isR8D0724('nope')).toBe(false)
  })

  it('r8d0724Line 含文字', () => {
    const key = Object.keys(R8D0724)[0]
    expect(r8d0724Line(key)).toContain(r8d0724Of(key)!.text)
  })
})
