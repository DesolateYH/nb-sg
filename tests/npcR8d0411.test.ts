import { describe, it, expect } from 'vitest'
import { R8D0411, r8d0411Of, r8d0411Line, r8d0411Level, isR8D0411, r8d0411Ids } from '../shared/social/npcR8d0411'

describe('NPC 从容气', () => {
  it('每人都有从容气记录', () => {
    for (const key of Object.keys(R8D0411)) {
      const v = r8d0411Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0411Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0411)[0]
    const v = r8d0411Of(key)!
    v.text = '污染'
    expect(r8d0411Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0411Of(bad)).toBeNull()
      expect(r8d0411Line(bad)).toBe('')
      expect(r8d0411Level(bad)).toBe(0)
      expect(isR8D0411(bad)).toBe(false)
    }
  })

  it('r8d0411Ids 与表键一致', () => {
    expect(r8d0411Ids()).toEqual(Object.keys(R8D0411))
  })

  it('r8d0411Level / isR8D0411 一致', () => {
    for (const key of Object.keys(R8D0411)) expect(r8d0411Level(key)).toBe(r8d0411Of(key)!.level)
    const hit = Object.keys(R8D0411).find((k) => r8d0411Level(k) >= 1)!
    expect(isR8D0411(hit)).toBe(true)
    expect(isR8D0411('nope')).toBe(false)
  })

  it('r8d0411Line 含文字', () => {
    const key = Object.keys(R8D0411)[0]
    expect(r8d0411Line(key)).toContain(r8d0411Of(key)!.text)
  })
})
