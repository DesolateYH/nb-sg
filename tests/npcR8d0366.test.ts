import { describe, it, expect } from 'vitest'
import { R8D0366, r8d0366Of, r8d0366Line, r8d0366Level, isR8D0366, r8d0366Ids } from '../shared/social/npcR8d0366'

describe('NPC 自强心', () => {
  it('每人都有自强心记录', () => {
    for (const key of Object.keys(R8D0366)) {
      const v = r8d0366Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0366Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0366)[0]
    const v = r8d0366Of(key)!
    v.text = '污染'
    expect(r8d0366Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0366Of(bad)).toBeNull()
      expect(r8d0366Line(bad)).toBe('')
      expect(r8d0366Level(bad)).toBe(0)
      expect(isR8D0366(bad)).toBe(false)
    }
  })

  it('r8d0366Ids 与表键一致', () => {
    expect(r8d0366Ids()).toEqual(Object.keys(R8D0366))
  })

  it('r8d0366Level / isR8D0366 一致', () => {
    for (const key of Object.keys(R8D0366)) expect(r8d0366Level(key)).toBe(r8d0366Of(key)!.level)
    const hit = Object.keys(R8D0366).find((k) => r8d0366Level(k) >= 1)!
    expect(isR8D0366(hit)).toBe(true)
    expect(isR8D0366('nope')).toBe(false)
  })

  it('r8d0366Line 含文字', () => {
    const key = Object.keys(R8D0366)[0]
    expect(r8d0366Line(key)).toContain(r8d0366Of(key)!.text)
  })
})
