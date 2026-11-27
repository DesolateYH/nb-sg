import { describe, it, expect } from 'vitest'
import { RUDENESSES, rudenessOf, rudenessLine, rudenessLevel, isRude, rudenessIds } from '../shared/social/npcRudeness'

describe('NPC 粗鲁', () => {
  it('每人都有粗鲁记录', () => {
    for (const key of Object.keys(RUDENESSES)) {
      const v = rudenessOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('rudenessOf 返回副本，未知给 null', () => {
    const key = Object.keys(RUDENESSES)[0]
    const v = rudenessOf(key)!
    v.text = '污染'
    expect(rudenessOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(rudenessOf(bad)).toBeNull()
      expect(rudenessLine(bad)).toBe('')
      expect(rudenessLevel(bad)).toBe(0)
      expect(isRude(bad)).toBe(false)
    }
  })

  it('rudenessIds 与表键一致', () => {
    expect(rudenessIds()).toEqual(Object.keys(RUDENESSES))
  })

  it('rudenessLevel / isRude 一致', () => {
    for (const key of Object.keys(RUDENESSES)) expect(rudenessLevel(key)).toBe(rudenessOf(key)!.level)
    const hit = Object.keys(RUDENESSES).find((k) => rudenessLevel(k) >= 7)!
    expect(isRude(hit)).toBe(true)
    expect(isRude('nope')).toBe(false)
  })

  it('rudenessLine 含文字', () => {
    const key = Object.keys(RUDENESSES)[0]
    expect(rudenessLine(key)).toContain(rudenessOf(key)!.text)
  })
})
