import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import {
  GRUDGES, grudgeOf, grudgeLevel, grudgeText, isFeud, grudgePairs,
} from '../shared/jianghu/grudgeLedger'

describe('仇怨账', () => {
  it('仇怨条目来自 NPC 档案，双方都是有效 id', () => {
    const ids = NPC_PROFILES.map((p) => p.id)
    expect(GRUDGES.length).toBeGreaterThan(0)
    for (const g of GRUDGES) {
      expect(ids).toContain(g.a)
      expect(ids).toContain(g.b)
      expect(g.reason.length).toBeGreaterThan(0)
    }
  })

  it('grudgeOf 两序同值，未知 / 同人给 null', () => {
    const g = GRUDGES[0]
    expect(grudgeOf(g.a, g.b)).toEqual(grudgeOf(g.b, g.a))
    expect(grudgeOf('nope', g.a)).toBeNull()
    expect(grudgeOf('toString', g.a)).toBeNull()
    expect(grudgeOf(g.a, g.a)).toBeNull()
    expect(grudgeOf(42, g.a)).toBeNull()
  })

  it('grudgeLevel 随旧怨次数升级，坏次数退到 0', () => {
    const g = GRUDGES[0]
    expect(grudgeLevel(g.a, g.b, 0)).toBe(0)
    expect(grudgeLevel(g.a, g.b, 10)).toBeGreaterThan(0)
    for (const bad of [NaN, -1, 1.5, Infinity, 'x'] as any[]) {
      expect(grudgeLevel(g.a, g.b, bad)).toBe(0)
    }
    expect(grudgeLevel('nope', g.a, 10)).toBe(0)
  })

  it('isFeud 只认有仇怨的对', () => {
    const g = GRUDGES[0]
    expect(isFeud(g.a, g.b)).toBe(true)
    expect(isFeud(g.b, g.a)).toBe(true)
    expect(isFeud('huolang', 'huolang')).toBe(false)
    expect(isFeud('nope', g.a)).toBe(false)
  })

  it('grudgeText 给出旧怨缘由', () => {
    const g = GRUDGES[0]
    expect(grudgeText(g.a, g.b)).toBe(g.reason)
    expect(grudgeText('nope', g.a)).toBe('')
  })

  it('grudgePairs 列出所有有仇怨的无序对', () => {
    expect(grudgePairs().length).toBe(GRUDGES.length)
    for (const p of grudgePairs()) expect(isFeud(p[0], p[1])).toBe(true)
  })
})
