import { describe, it, expect } from 'vitest'
import { R8D1460, r8d1460Of, r8d1460Line, r8d1460Level, isR8D1460, r8d1460Ids } from '../shared/social/npcR8d1460'

describe('NPC 朴实思', () => {
  it('每人都有朴实思记录', () => {
    for (const key of Object.keys(R8D1460)) {
      const v = r8d1460Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1460Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1460)[0]
    const v = r8d1460Of(key)!
    v.text = '污染'
    expect(r8d1460Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1460Of(bad)).toBeNull()
      expect(r8d1460Line(bad)).toBe('')
      expect(r8d1460Level(bad)).toBe(0)
      expect(isR8D1460(bad)).toBe(false)
    }
  })

  it('r8d1460Ids 与表键一致', () => {
    expect(r8d1460Ids()).toEqual(Object.keys(R8D1460))
  })

  it('r8d1460Level / isR8D1460 一致', () => {
    for (const key of Object.keys(R8D1460)) expect(r8d1460Level(key)).toBe(r8d1460Of(key)!.level)
    const hit = Object.keys(R8D1460).find((k) => r8d1460Level(k) >= 5)!
    expect(isR8D1460(hit)).toBe(true)
    expect(isR8D1460('nope')).toBe(false)
  })

  it('r8d1460Line 含文字', () => {
    const key = Object.keys(R8D1460)[0]
    expect(r8d1460Line(key)).toContain(r8d1460Of(key)!.text)
  })
})
