import { describe, it, expect } from 'vitest'
import { R8D0512, r8d0512Of, r8d0512Line, r8d0512Level, isR8D0512, r8d0512Ids } from '../shared/social/npcR8d0512'

describe('NPC 镇定神', () => {
  it('每人都有镇定神记录', () => {
    for (const key of Object.keys(R8D0512)) {
      const v = r8d0512Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0512Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0512)[0]
    const v = r8d0512Of(key)!
    v.text = '污染'
    expect(r8d0512Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0512Of(bad)).toBeNull()
      expect(r8d0512Line(bad)).toBe('')
      expect(r8d0512Level(bad)).toBe(0)
      expect(isR8D0512(bad)).toBe(false)
    }
  })

  it('r8d0512Ids 与表键一致', () => {
    expect(r8d0512Ids()).toEqual(Object.keys(R8D0512))
  })

  it('r8d0512Level / isR8D0512 一致', () => {
    for (const key of Object.keys(R8D0512)) expect(r8d0512Level(key)).toBe(r8d0512Of(key)!.level)
    const hit = Object.keys(R8D0512).find((k) => r8d0512Level(k) >= 2)!
    expect(isR8D0512(hit)).toBe(true)
    expect(isR8D0512('nope')).toBe(false)
  })

  it('r8d0512Line 含文字', () => {
    const key = Object.keys(R8D0512)[0]
    expect(r8d0512Line(key)).toContain(r8d0512Of(key)!.text)
  })
})
