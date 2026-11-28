import { describe, it, expect } from 'vitest'
import { FAINTHEARTEDS, faintheartedOf, faintheartedLine, faintheartedLevel, isFainthearted, faintheartedIds } from '../shared/social/npcFainthearted'

describe('NPC 怯懦', () => {
  it('每人都有怯懦记录', () => {
    for (const key of Object.keys(FAINTHEARTEDS)) {
      const v = faintheartedOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('faintheartedOf 返回副本，未知给 null', () => {
    const key = Object.keys(FAINTHEARTEDS)[0]
    const v = faintheartedOf(key)!
    v.text = '污染'
    expect(faintheartedOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(faintheartedOf(bad)).toBeNull()
      expect(faintheartedLine(bad)).toBe('')
      expect(faintheartedLevel(bad)).toBe(0)
      expect(isFainthearted(bad)).toBe(false)
    }
  })

  it('faintheartedIds 与表键一致', () => {
    expect(faintheartedIds()).toEqual(Object.keys(FAINTHEARTEDS))
  })

  it('faintheartedLevel / isFainthearted 一致', () => {
    for (const key of Object.keys(FAINTHEARTEDS)) expect(faintheartedLevel(key)).toBe(faintheartedOf(key)!.level)
    const hit = Object.keys(FAINTHEARTEDS).find((k) => faintheartedLevel(k) >= 6)!
    expect(isFainthearted(hit)).toBe(true)
    expect(isFainthearted('nope')).toBe(false)
  })

  it('faintheartedLine 含文字', () => {
    const key = Object.keys(FAINTHEARTEDS)[0]
    expect(faintheartedLine(key)).toContain(faintheartedOf(key)!.text)
  })
})
