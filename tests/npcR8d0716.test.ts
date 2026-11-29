import { describe, it, expect } from 'vitest'
import { R8D0716, r8d0716Of, r8d0716Line, r8d0716Level, isR8D0716, r8d0716Ids } from '../shared/social/npcR8d0716'

describe('NPC 倔强骨', () => {
  it('每人都有倔强骨记录', () => {
    for (const key of Object.keys(R8D0716)) {
      const v = r8d0716Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0716Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0716)[0]
    const v = r8d0716Of(key)!
    v.text = '污染'
    expect(r8d0716Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0716Of(bad)).toBeNull()
      expect(r8d0716Line(bad)).toBe('')
      expect(r8d0716Level(bad)).toBe(0)
      expect(isR8D0716(bad)).toBe(false)
    }
  })

  it('r8d0716Ids 与表键一致', () => {
    expect(r8d0716Ids()).toEqual(Object.keys(R8D0716))
  })

  it('r8d0716Level / isR8D0716 一致', () => {
    for (const key of Object.keys(R8D0716)) expect(r8d0716Level(key)).toBe(r8d0716Of(key)!.level)
    const hit = Object.keys(R8D0716).find((k) => r8d0716Level(k) >= 1)!
    expect(isR8D0716(hit)).toBe(true)
    expect(isR8D0716('nope')).toBe(false)
  })

  it('r8d0716Line 含文字', () => {
    const key = Object.keys(R8D0716)[0]
    expect(r8d0716Line(key)).toContain(r8d0716Of(key)!.text)
  })
})
