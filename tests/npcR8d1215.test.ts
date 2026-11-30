import { describe, it, expect } from 'vitest'
import { R8D1215, r8d1215Of, r8d1215Line, r8d1215Level, isR8D1215, r8d1215Ids } from '../shared/social/npcR8d1215'

describe('NPC 刚强意', () => {
  it('每人都有刚强意记录', () => {
    for (const key of Object.keys(R8D1215)) {
      const v = r8d1215Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1215Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1215)[0]
    const v = r8d1215Of(key)!
    v.text = '污染'
    expect(r8d1215Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1215Of(bad)).toBeNull()
      expect(r8d1215Line(bad)).toBe('')
      expect(r8d1215Level(bad)).toBe(0)
      expect(isR8D1215(bad)).toBe(false)
    }
  })

  it('r8d1215Ids 与表键一致', () => {
    expect(r8d1215Ids()).toEqual(Object.keys(R8D1215))
  })

  it('r8d1215Level / isR8D1215 一致', () => {
    for (const key of Object.keys(R8D1215)) expect(r8d1215Level(key)).toBe(r8d1215Of(key)!.level)
    const hit = Object.keys(R8D1215).find((k) => r8d1215Level(k) >= 5)!
    expect(isR8D1215(hit)).toBe(true)
    expect(isR8D1215('nope')).toBe(false)
  })

  it('r8d1215Line 含文字', () => {
    const key = Object.keys(R8D1215)[0]
    expect(r8d1215Line(key)).toContain(r8d1215Of(key)!.text)
  })
})
