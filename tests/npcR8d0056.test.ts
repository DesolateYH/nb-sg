import { describe, it, expect } from 'vitest'
import { R8D0056, r8d0056Of, r8d0056Line, r8d0056Level, isR8D0056, r8d0056Ids } from '../shared/social/npcR8d0056'

describe('NPC 仁厚度', () => {
  it('每人都有仁厚度记录', () => {
    for (const key of Object.keys(R8D0056)) {
      const v = r8d0056Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0056Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0056)[0]
    const v = r8d0056Of(key)!
    v.text = '污染'
    expect(r8d0056Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0056Of(bad)).toBeNull()
      expect(r8d0056Line(bad)).toBe('')
      expect(r8d0056Level(bad)).toBe(0)
      expect(isR8D0056(bad)).toBe(false)
    }
  })

  it('r8d0056Ids 与表键一致', () => {
    expect(r8d0056Ids()).toEqual(Object.keys(R8D0056))
  })

  it('r8d0056Level / isR8D0056 一致', () => {
    for (const key of Object.keys(R8D0056)) expect(r8d0056Level(key)).toBe(r8d0056Of(key)!.level)
    const hit = Object.keys(R8D0056).find((k) => r8d0056Level(k) >= 1)!
    expect(isR8D0056(hit)).toBe(true)
    expect(isR8D0056('nope')).toBe(false)
  })

  it('r8d0056Line 含文字', () => {
    const key = Object.keys(R8D0056)[0]
    expect(r8d0056Line(key)).toContain(r8d0056Of(key)!.text)
  })
})
