import { describe, it, expect } from 'vitest'
import { INTREPIDS, intrepidOf, intrepidLine, intrepidLevel, isIntrepid, intrepidIds } from '../shared/social/npcIntrepid'

describe('NPC 刚毅', () => {
  it('每人都有刚毅记录', () => {
    for (const key of Object.keys(INTREPIDS)) {
      const v = intrepidOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('intrepidOf 返回副本，未知给 null', () => {
    const key = Object.keys(INTREPIDS)[0]
    const v = intrepidOf(key)!
    v.text = '污染'
    expect(intrepidOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(intrepidOf(bad)).toBeNull()
      expect(intrepidLine(bad)).toBe('')
      expect(intrepidLevel(bad)).toBe(0)
      expect(isIntrepid(bad)).toBe(false)
    }
  })

  it('intrepidIds 与表键一致', () => {
    expect(intrepidIds()).toEqual(Object.keys(INTREPIDS))
  })

  it('intrepidLevel / isIntrepid 一致', () => {
    for (const key of Object.keys(INTREPIDS)) expect(intrepidLevel(key)).toBe(intrepidOf(key)!.level)
    const hit = Object.keys(INTREPIDS).find((k) => intrepidLevel(k) >= 7)!
    expect(isIntrepid(hit)).toBe(true)
    expect(isIntrepid('nope')).toBe(false)
  })

  it('intrepidLine 含文字', () => {
    const key = Object.keys(INTREPIDS)[0]
    expect(intrepidLine(key)).toContain(intrepidOf(key)!.text)
  })
})
