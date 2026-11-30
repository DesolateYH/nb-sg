import { describe, it, expect } from 'vitest'
import { R8D1859, r8d1859Of, r8d1859Line, r8d1859Level, isR8D1859, r8d1859Ids } from '../shared/social/npcR8d1859'

describe('NPC 纯真格', () => {
  it('每人都有纯真格记录', () => {
    for (const key of Object.keys(R8D1859)) {
      const v = r8d1859Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1859Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1859)[0]
    const v = r8d1859Of(key)!
    v.text = '污染'
    expect(r8d1859Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1859Of(bad)).toBeNull()
      expect(r8d1859Line(bad)).toBe('')
      expect(r8d1859Level(bad)).toBe(0)
      expect(isR8D1859(bad)).toBe(false)
    }
  })

  it('r8d1859Ids 与表键一致', () => {
    expect(r8d1859Ids()).toEqual(Object.keys(R8D1859))
  })

  it('r8d1859Level / isR8D1859 一致', () => {
    for (const key of Object.keys(R8D1859)) expect(r8d1859Level(key)).toBe(r8d1859Of(key)!.level)
    const hit = Object.keys(R8D1859).find((k) => r8d1859Level(k) >= 4)!
    expect(isR8D1859(hit)).toBe(true)
    expect(isR8D1859('nope')).toBe(false)
  })

  it('r8d1859Line 含文字', () => {
    const key = Object.keys(R8D1859)[0]
    expect(r8d1859Line(key)).toContain(r8d1859Of(key)!.text)
  })
})
