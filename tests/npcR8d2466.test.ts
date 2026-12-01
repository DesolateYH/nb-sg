import { describe, it, expect } from 'vitest'
import { R8D2466, r8d2466Of, r8d2466Line, r8d2466Level, isR8D2466, r8d2466Ids } from '../shared/social/npcR8d2466'

describe('NPC 自强魄', () => {
  it('每人都有自强魄记录', () => {
    for (const key of Object.keys(R8D2466)) {
      const v = r8d2466Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2466Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2466)[0]
    const v = r8d2466Of(key)!
    v.text = '污染'
    expect(r8d2466Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2466Of(bad)).toBeNull()
      expect(r8d2466Line(bad)).toBe('')
      expect(r8d2466Level(bad)).toBe(0)
      expect(isR8D2466(bad)).toBe(false)
    }
  })

  it('r8d2466Ids 与表键一致', () => {
    expect(r8d2466Ids()).toEqual(Object.keys(R8D2466))
  })

  it('r8d2466Level / isR8D2466 一致', () => {
    for (const key of Object.keys(R8D2466)) expect(r8d2466Level(key)).toBe(r8d2466Of(key)!.level)
    const hit = Object.keys(R8D2466).find((k) => r8d2466Level(k) >= 1)!
    expect(isR8D2466(hit)).toBe(true)
    expect(isR8D2466('nope')).toBe(false)
  })

  it('r8d2466Line 含文字', () => {
    const key = Object.keys(R8D2466)[0]
    expect(r8d2466Line(key)).toContain(r8d2466Of(key)!.text)
  })
})
