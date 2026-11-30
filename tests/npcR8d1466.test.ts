import { describe, it, expect } from 'vitest'
import { R8D1466, r8d1466Of, r8d1466Line, r8d1466Level, isR8D1466, r8d1466Ids } from '../shared/social/npcR8d1466'

describe('NPC 自强思', () => {
  it('每人都有自强思记录', () => {
    for (const key of Object.keys(R8D1466)) {
      const v = r8d1466Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1466Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1466)[0]
    const v = r8d1466Of(key)!
    v.text = '污染'
    expect(r8d1466Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1466Of(bad)).toBeNull()
      expect(r8d1466Line(bad)).toBe('')
      expect(r8d1466Level(bad)).toBe(0)
      expect(isR8D1466(bad)).toBe(false)
    }
  })

  it('r8d1466Ids 与表键一致', () => {
    expect(r8d1466Ids()).toEqual(Object.keys(R8D1466))
  })

  it('r8d1466Level / isR8D1466 一致', () => {
    for (const key of Object.keys(R8D1466)) expect(r8d1466Level(key)).toBe(r8d1466Of(key)!.level)
    const hit = Object.keys(R8D1466).find((k) => r8d1466Level(k) >= 1)!
    expect(isR8D1466(hit)).toBe(true)
    expect(isR8D1466('nope')).toBe(false)
  })

  it('r8d1466Line 含文字', () => {
    const key = Object.keys(R8D1466)[0]
    expect(r8d1466Line(key)).toContain(r8d1466Of(key)!.text)
  })
})
