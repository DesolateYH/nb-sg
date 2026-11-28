import { describe, it, expect } from 'vitest'
import { R8D0155, r8d0155Of, r8d0155Line, r8d0155Level, isR8D0155, r8d0155Ids } from '../shared/social/npcR8d0155'

describe('NPC 侠义感', () => {
  it('每人都有侠义感记录', () => {
    for (const key of Object.keys(R8D0155)) {
      const v = r8d0155Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0155Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0155)[0]
    const v = r8d0155Of(key)!
    v.text = '污染'
    expect(r8d0155Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0155Of(bad)).toBeNull()
      expect(r8d0155Line(bad)).toBe('')
      expect(r8d0155Level(bad)).toBe(0)
      expect(isR8D0155(bad)).toBe(false)
    }
  })

  it('r8d0155Ids 与表键一致', () => {
    expect(r8d0155Ids()).toEqual(Object.keys(R8D0155))
  })

  it('r8d0155Level / isR8D0155 一致', () => {
    for (const key of Object.keys(R8D0155)) expect(r8d0155Level(key)).toBe(r8d0155Of(key)!.level)
    const hit = Object.keys(R8D0155).find((k) => r8d0155Level(k) >= 5)!
    expect(isR8D0155(hit)).toBe(true)
    expect(isR8D0155('nope')).toBe(false)
  })

  it('r8d0155Line 含文字', () => {
    const key = Object.keys(R8D0155)[0]
    expect(r8d0155Line(key)).toContain(r8d0155Of(key)!.text)
  })
})
