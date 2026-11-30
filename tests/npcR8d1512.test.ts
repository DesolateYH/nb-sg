import { describe, it, expect } from 'vitest'
import { R8D1512, r8d1512Of, r8d1512Line, r8d1512Level, isR8D1512, r8d1512Ids } from '../shared/social/npcR8d1512'

describe('NPC 镇定见', () => {
  it('每人都有镇定见记录', () => {
    for (const key of Object.keys(R8D1512)) {
      const v = r8d1512Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1512Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1512)[0]
    const v = r8d1512Of(key)!
    v.text = '污染'
    expect(r8d1512Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1512Of(bad)).toBeNull()
      expect(r8d1512Line(bad)).toBe('')
      expect(r8d1512Level(bad)).toBe(0)
      expect(isR8D1512(bad)).toBe(false)
    }
  })

  it('r8d1512Ids 与表键一致', () => {
    expect(r8d1512Ids()).toEqual(Object.keys(R8D1512))
  })

  it('r8d1512Level / isR8D1512 一致', () => {
    for (const key of Object.keys(R8D1512)) expect(r8d1512Level(key)).toBe(r8d1512Of(key)!.level)
    const hit = Object.keys(R8D1512).find((k) => r8d1512Level(k) >= 2)!
    expect(isR8D1512(hit)).toBe(true)
    expect(isR8D1512('nope')).toBe(false)
  })

  it('r8d1512Line 含文字', () => {
    const key = Object.keys(R8D1512)[0]
    expect(r8d1512Line(key)).toContain(r8d1512Of(key)!.text)
  })
})
