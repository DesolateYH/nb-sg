import { describe, it, expect } from 'vitest'
import { R8D1574, r8d1574Of, r8d1574Line, r8d1574Level, isR8D1574, r8d1574Ids } from '../shared/social/npcR8d1574'

describe('NPC 粗犷见', () => {
  it('每人都有粗犷见记录', () => {
    for (const key of Object.keys(R8D1574)) {
      const v = r8d1574Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1574Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1574)[0]
    const v = r8d1574Of(key)!
    v.text = '污染'
    expect(r8d1574Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1574Of(bad)).toBeNull()
      expect(r8d1574Line(bad)).toBe('')
      expect(r8d1574Level(bad)).toBe(0)
      expect(isR8D1574(bad)).toBe(false)
    }
  })

  it('r8d1574Ids 与表键一致', () => {
    expect(r8d1574Ids()).toEqual(Object.keys(R8D1574))
  })

  it('r8d1574Level / isR8D1574 一致', () => {
    for (const key of Object.keys(R8D1574)) expect(r8d1574Level(key)).toBe(r8d1574Of(key)!.level)
    const hit = Object.keys(R8D1574).find((k) => r8d1574Level(k) >= 4)!
    expect(isR8D1574(hit)).toBe(true)
    expect(isR8D1574('nope')).toBe(false)
  })

  it('r8d1574Line 含文字', () => {
    const key = Object.keys(R8D1574)[0]
    expect(r8d1574Line(key)).toContain(r8d1574Of(key)!.text)
  })
})
