import { describe, it, expect } from 'vitest'
import { RESOURCEFULS, resourcefulOf, resourcefulLine, resourcefulLevel, isResourceful, resourcefulIds } from '../shared/social/npcResourceful'

describe('NPC 机变', () => {
  it('每人都有机变记录', () => {
    for (const key of Object.keys(RESOURCEFULS)) {
      const v = resourcefulOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('resourcefulOf 返回副本，未知给 null', () => {
    const key = Object.keys(RESOURCEFULS)[0]
    const v = resourcefulOf(key)!
    v.text = '污染'
    expect(resourcefulOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(resourcefulOf(bad)).toBeNull()
      expect(resourcefulLine(bad)).toBe('')
      expect(resourcefulLevel(bad)).toBe(0)
      expect(isResourceful(bad)).toBe(false)
    }
  })

  it('resourcefulIds 与表键一致', () => {
    expect(resourcefulIds()).toEqual(Object.keys(RESOURCEFULS))
  })

  it('resourcefulLevel / isResourceful 一致', () => {
    for (const key of Object.keys(RESOURCEFULS)) expect(resourcefulLevel(key)).toBe(resourcefulOf(key)!.level)
    const hit = Object.keys(RESOURCEFULS).find((k) => resourcefulLevel(k) >= 7)!
    expect(isResourceful(hit)).toBe(true)
    expect(isResourceful('nope')).toBe(false)
  })

  it('resourcefulLine 含文字', () => {
    const key = Object.keys(RESOURCEFULS)[0]
    expect(resourcefulLine(key)).toContain(resourcefulOf(key)!.text)
  })
})
