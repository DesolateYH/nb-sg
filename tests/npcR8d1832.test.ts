import { describe, it, expect } from 'vitest'
import { R8D1832, r8d1832Of, r8d1832Line, r8d1832Level, isR8D1832, r8d1832Ids } from '../shared/social/npcR8d1832'

describe('NPC 热情格', () => {
  it('每人都有热情格记录', () => {
    for (const key of Object.keys(R8D1832)) {
      const v = r8d1832Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1832Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1832)[0]
    const v = r8d1832Of(key)!
    v.text = '污染'
    expect(r8d1832Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1832Of(bad)).toBeNull()
      expect(r8d1832Line(bad)).toBe('')
      expect(r8d1832Level(bad)).toBe(0)
      expect(isR8D1832(bad)).toBe(false)
    }
  })

  it('r8d1832Ids 与表键一致', () => {
    expect(r8d1832Ids()).toEqual(Object.keys(R8D1832))
  })

  it('r8d1832Level / isR8D1832 一致', () => {
    for (const key of Object.keys(R8D1832)) expect(r8d1832Level(key)).toBe(r8d1832Of(key)!.level)
    const hit = Object.keys(R8D1832).find((k) => r8d1832Level(k) >= 2)!
    expect(isR8D1832(hit)).toBe(true)
    expect(isR8D1832('nope')).toBe(false)
  })

  it('r8d1832Line 含文字', () => {
    const key = Object.keys(R8D1832)[0]
    expect(r8d1832Line(key)).toContain(r8d1832Of(key)!.text)
  })
})
