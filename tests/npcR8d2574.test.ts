import { describe, it, expect } from 'vitest'
import { R8D2574, r8d2574Of, r8d2574Line, r8d2574Level, isR8D2574, r8d2574Ids } from '../shared/social/npcR8d2574'

describe('NPC 粗犷锐', () => {
  it('每人都有粗犷锐记录', () => {
    for (const key of Object.keys(R8D2574)) {
      const v = r8d2574Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2574Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2574)[0]
    const v = r8d2574Of(key)!
    v.text = '污染'
    expect(r8d2574Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2574Of(bad)).toBeNull()
      expect(r8d2574Line(bad)).toBe('')
      expect(r8d2574Level(bad)).toBe(0)
      expect(isR8D2574(bad)).toBe(false)
    }
  })

  it('r8d2574Ids 与表键一致', () => {
    expect(r8d2574Ids()).toEqual(Object.keys(R8D2574))
  })

  it('r8d2574Level / isR8D2574 一致', () => {
    for (const key of Object.keys(R8D2574)) expect(r8d2574Level(key)).toBe(r8d2574Of(key)!.level)
    const hit = Object.keys(R8D2574).find((k) => r8d2574Level(k) >= 4)!
    expect(isR8D2574(hit)).toBe(true)
    expect(isR8D2574('nope')).toBe(false)
  })

  it('r8d2574Line 含文字', () => {
    const key = Object.keys(R8D2574)[0]
    expect(r8d2574Line(key)).toContain(r8d2574Of(key)!.text)
  })
})
