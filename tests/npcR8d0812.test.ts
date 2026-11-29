import { describe, it, expect } from 'vitest'
import { R8D0812, r8d0812Of, r8d0812Line, r8d0812Level, isR8D0812, r8d0812Ids } from '../shared/social/npcR8d0812'

describe('NPC 镇定胆', () => {
  it('每人都有镇定胆记录', () => {
    for (const key of Object.keys(R8D0812)) {
      const v = r8d0812Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0812Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0812)[0]
    const v = r8d0812Of(key)!
    v.text = '污染'
    expect(r8d0812Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0812Of(bad)).toBeNull()
      expect(r8d0812Line(bad)).toBe('')
      expect(r8d0812Level(bad)).toBe(0)
      expect(isR8D0812(bad)).toBe(false)
    }
  })

  it('r8d0812Ids 与表键一致', () => {
    expect(r8d0812Ids()).toEqual(Object.keys(R8D0812))
  })

  it('r8d0812Level / isR8D0812 一致', () => {
    for (const key of Object.keys(R8D0812)) expect(r8d0812Level(key)).toBe(r8d0812Of(key)!.level)
    const hit = Object.keys(R8D0812).find((k) => r8d0812Level(k) >= 2)!
    expect(isR8D0812(hit)).toBe(true)
    expect(isR8D0812('nope')).toBe(false)
  })

  it('r8d0812Line 含文字', () => {
    const key = Object.keys(R8D0812)[0]
    expect(r8d0812Line(key)).toContain(r8d0812Of(key)!.text)
  })
})
