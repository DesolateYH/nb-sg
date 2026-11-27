import { describe, it, expect } from 'vitest'
import { JOVIALS, jovialOf, jovialLine, jovialLevel, isJovial, jovialIds } from '../shared/social/npcJovial'

describe('NPC 和煦', () => {
  it('每人都有和煦记录', () => {
    for (const key of Object.keys(JOVIALS)) {
      const v = jovialOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('jovialOf 返回副本，未知给 null', () => {
    const key = Object.keys(JOVIALS)[0]
    const v = jovialOf(key)!
    v.text = '污染'
    expect(jovialOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(jovialOf(bad)).toBeNull()
      expect(jovialLine(bad)).toBe('')
      expect(jovialLevel(bad)).toBe(0)
      expect(isJovial(bad)).toBe(false)
    }
  })

  it('jovialIds 与表键一致', () => {
    expect(jovialIds()).toEqual(Object.keys(JOVIALS))
  })

  it('jovialLevel / isJovial 一致', () => {
    for (const key of Object.keys(JOVIALS)) expect(jovialLevel(key)).toBe(jovialOf(key)!.level)
    const hit = Object.keys(JOVIALS).find((k) => jovialLevel(k) >= 7)!
    expect(isJovial(hit)).toBe(true)
    expect(isJovial('nope')).toBe(false)
  })

  it('jovialLine 含文字', () => {
    const key = Object.keys(JOVIALS)[0]
    expect(jovialLine(key)).toContain(jovialOf(key)!.text)
  })
})
