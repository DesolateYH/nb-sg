import { describe, it, expect } from 'vitest'
import { R8D1274, r8d1274Of, r8d1274Line, r8d1274Level, isR8D1274, r8d1274Ids } from '../shared/social/npcR8d1274'

describe('NPC 粗犷意', () => {
  it('每人都有粗犷意记录', () => {
    for (const key of Object.keys(R8D1274)) {
      const v = r8d1274Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1274Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1274)[0]
    const v = r8d1274Of(key)!
    v.text = '污染'
    expect(r8d1274Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1274Of(bad)).toBeNull()
      expect(r8d1274Line(bad)).toBe('')
      expect(r8d1274Level(bad)).toBe(0)
      expect(isR8D1274(bad)).toBe(false)
    }
  })

  it('r8d1274Ids 与表键一致', () => {
    expect(r8d1274Ids()).toEqual(Object.keys(R8D1274))
  })

  it('r8d1274Level / isR8D1274 一致', () => {
    for (const key of Object.keys(R8D1274)) expect(r8d1274Level(key)).toBe(r8d1274Of(key)!.level)
    const hit = Object.keys(R8D1274).find((k) => r8d1274Level(k) >= 4)!
    expect(isR8D1274(hit)).toBe(true)
    expect(isR8D1274('nope')).toBe(false)
  })

  it('r8d1274Line 含文字', () => {
    const key = Object.keys(R8D1274)[0]
    expect(r8d1274Line(key)).toContain(r8d1274Of(key)!.text)
  })
})
