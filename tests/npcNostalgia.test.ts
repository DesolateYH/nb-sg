import { describe, it, expect } from 'vitest'
import { NOSTALGIAS, nostalgiaOf, nostalgiaLine, nostalgiaLevel, isNostalgic, nostalgiaIds } from '../shared/social/npcNostalgia'

describe('NPC 怀旧', () => {
  it('每人都有怀旧记录', () => {
    for (const key of Object.keys(NOSTALGIAS)) {
      const v = nostalgiaOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('nostalgiaOf 返回副本，未知给 null', () => {
    const key = Object.keys(NOSTALGIAS)[0]
    const v = nostalgiaOf(key)!
    v.text = '污染'
    expect(nostalgiaOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(nostalgiaOf(bad)).toBeNull()
      expect(nostalgiaLine(bad)).toBe('')
      expect(nostalgiaLevel(bad)).toBe(0)
      expect(isNostalgic(bad)).toBe(false)
    }
  })

  it('nostalgiaIds 与表键一致', () => {
    expect(nostalgiaIds()).toEqual(Object.keys(NOSTALGIAS))
  })

  it('nostalgiaLevel / isNostalgic 一致', () => {
    for (const key of Object.keys(NOSTALGIAS)) expect(nostalgiaLevel(key)).toBe(nostalgiaOf(key)!.level)
    const hit = Object.keys(NOSTALGIAS).find((k) => nostalgiaLevel(k) >= 7)!
    expect(isNostalgic(hit)).toBe(true)
    expect(isNostalgic('nope')).toBe(false)
  })

  it('nostalgiaLine 含文字', () => {
    const key = Object.keys(NOSTALGIAS)[0]
    expect(nostalgiaLine(key)).toContain(nostalgiaOf(key)!.text)
  })
})
