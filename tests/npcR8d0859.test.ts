import { describe, it, expect } from 'vitest'
import { R8D0859, r8d0859Of, r8d0859Line, r8d0859Level, isR8D0859, r8d0859Ids } from '../shared/social/npcR8d0859'

describe('NPC 纯真胆', () => {
  it('每人都有纯真胆记录', () => {
    for (const key of Object.keys(R8D0859)) {
      const v = r8d0859Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0859Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0859)[0]
    const v = r8d0859Of(key)!
    v.text = '污染'
    expect(r8d0859Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0859Of(bad)).toBeNull()
      expect(r8d0859Line(bad)).toBe('')
      expect(r8d0859Level(bad)).toBe(0)
      expect(isR8D0859(bad)).toBe(false)
    }
  })

  it('r8d0859Ids 与表键一致', () => {
    expect(r8d0859Ids()).toEqual(Object.keys(R8D0859))
  })

  it('r8d0859Level / isR8D0859 一致', () => {
    for (const key of Object.keys(R8D0859)) expect(r8d0859Level(key)).toBe(r8d0859Of(key)!.level)
    const hit = Object.keys(R8D0859).find((k) => r8d0859Level(k) >= 4)!
    expect(isR8D0859(hit)).toBe(true)
    expect(isR8D0859('nope')).toBe(false)
  })

  it('r8d0859Line 含文字', () => {
    const key = Object.keys(R8D0859)[0]
    expect(r8d0859Line(key)).toContain(r8d0859Of(key)!.text)
  })
})
