import { describe, it, expect } from 'vitest'
import { HOPEFULS, hopefulOf, hopefulLine, hopefulLevel, isHopeful, hopefulIds } from '../shared/social/npcHopeful'

describe('NPC 希望', () => {
  it('每人都有希望记录', () => {
    for (const key of Object.keys(HOPEFULS)) {
      const v = hopefulOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('hopefulOf 返回副本，未知给 null', () => {
    const key = Object.keys(HOPEFULS)[0]
    const v = hopefulOf(key)!
    v.text = '污染'
    expect(hopefulOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(hopefulOf(bad)).toBeNull()
      expect(hopefulLine(bad)).toBe('')
      expect(hopefulLevel(bad)).toBe(0)
      expect(isHopeful(bad)).toBe(false)
    }
  })

  it('hopefulIds 与表键一致', () => {
    expect(hopefulIds()).toEqual(Object.keys(HOPEFULS))
  })

  it('hopefulLevel / isHopeful 一致', () => {
    for (const key of Object.keys(HOPEFULS)) expect(hopefulLevel(key)).toBe(hopefulOf(key)!.level)
    const hit = Object.keys(HOPEFULS).find((k) => hopefulLevel(k) >= 7)!
    expect(isHopeful(hit)).toBe(true)
    expect(isHopeful('nope')).toBe(false)
  })

  it('hopefulLine 含文字', () => {
    const key = Object.keys(HOPEFULS)[0]
    expect(hopefulLine(key)).toContain(hopefulOf(key)!.text)
  })
})
