import { describe, it, expect } from 'vitest'
import { SHREWDS, shrewdOf, shrewdLine, shrewdLevel, isShrewd, shrewdIds } from '../shared/social/npcShrewd'

describe('NPC 精明', () => {
  it('每人都有精明记录', () => {
    for (const key of Object.keys(SHREWDS)) {
      const v = shrewdOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('shrewdOf 返回副本，未知给 null', () => {
    const key = Object.keys(SHREWDS)[0]
    const v = shrewdOf(key)!
    v.text = '污染'
    expect(shrewdOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(shrewdOf(bad)).toBeNull()
      expect(shrewdLine(bad)).toBe('')
      expect(shrewdLevel(bad)).toBe(0)
      expect(isShrewd(bad)).toBe(false)
    }
  })

  it('shrewdIds 与表键一致', () => {
    expect(shrewdIds()).toEqual(Object.keys(SHREWDS))
  })

  it('shrewdLevel / isShrewd 一致', () => {
    for (const key of Object.keys(SHREWDS)) expect(shrewdLevel(key)).toBe(shrewdOf(key)!.level)
    const hit = Object.keys(SHREWDS).find((k) => shrewdLevel(k) >= 7)!
    expect(isShrewd(hit)).toBe(true)
    expect(isShrewd('nope')).toBe(false)
  })

  it('shrewdLine 含文字', () => {
    const key = Object.keys(SHREWDS)[0]
    expect(shrewdLine(key)).toContain(shrewdOf(key)!.text)
  })
})
