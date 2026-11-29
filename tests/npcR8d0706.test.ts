import { describe, it, expect } from 'vitest'
import { R8D0706, r8d0706Of, r8d0706Line, r8d0706Level, isR8D0706, r8d0706Ids } from '../shared/social/npcR8d0706'

describe('NPC 果敢骨', () => {
  it('每人都有果敢骨记录', () => {
    for (const key of Object.keys(R8D0706)) {
      const v = r8d0706Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0706Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0706)[0]
    const v = r8d0706Of(key)!
    v.text = '污染'
    expect(r8d0706Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0706Of(bad)).toBeNull()
      expect(r8d0706Line(bad)).toBe('')
      expect(r8d0706Level(bad)).toBe(0)
      expect(isR8D0706(bad)).toBe(false)
    }
  })

  it('r8d0706Ids 与表键一致', () => {
    expect(r8d0706Ids()).toEqual(Object.keys(R8D0706))
  })

  it('r8d0706Level / isR8D0706 一致', () => {
    for (const key of Object.keys(R8D0706)) expect(r8d0706Level(key)).toBe(r8d0706Of(key)!.level)
    const hit = Object.keys(R8D0706).find((k) => r8d0706Level(k) >= 1)!
    expect(isR8D0706(hit)).toBe(true)
    expect(isR8D0706('nope')).toBe(false)
  })

  it('r8d0706Line 含文字', () => {
    const key = Object.keys(R8D0706)[0]
    expect(r8d0706Line(key)).toContain(r8d0706Of(key)!.text)
  })
})
