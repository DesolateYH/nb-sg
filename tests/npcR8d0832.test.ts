import { describe, it, expect } from 'vitest'
import { R8D0832, r8d0832Of, r8d0832Line, r8d0832Level, isR8D0832, r8d0832Ids } from '../shared/social/npcR8d0832'

describe('NPC 热情胆', () => {
  it('每人都有热情胆记录', () => {
    for (const key of Object.keys(R8D0832)) {
      const v = r8d0832Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0832Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0832)[0]
    const v = r8d0832Of(key)!
    v.text = '污染'
    expect(r8d0832Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0832Of(bad)).toBeNull()
      expect(r8d0832Line(bad)).toBe('')
      expect(r8d0832Level(bad)).toBe(0)
      expect(isR8D0832(bad)).toBe(false)
    }
  })

  it('r8d0832Ids 与表键一致', () => {
    expect(r8d0832Ids()).toEqual(Object.keys(R8D0832))
  })

  it('r8d0832Level / isR8D0832 一致', () => {
    for (const key of Object.keys(R8D0832)) expect(r8d0832Level(key)).toBe(r8d0832Of(key)!.level)
    const hit = Object.keys(R8D0832).find((k) => r8d0832Level(k) >= 2)!
    expect(isR8D0832(hit)).toBe(true)
    expect(isR8D0832('nope')).toBe(false)
  })

  it('r8d0832Line 含文字', () => {
    const key = Object.keys(R8D0832)[0]
    expect(r8d0832Line(key)).toContain(r8d0832Of(key)!.text)
  })
})
