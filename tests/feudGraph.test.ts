import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import {
  FEUD_EDGES, feudReach, feudDistance, feudChain, isInFeud, feudNeighbors,
} from '../shared/relation/feudGraph'

const ids = NPC_PROFILES.map((p) => p.id)

describe('仇怨图谱', () => {
  it('仇怨边都是有效 NPC 对，无自环', () => {
    for (const [a, b] of FEUD_EDGES) {
      expect(ids).toContain(a)
      expect(ids).toContain(b)
      expect(a).not.toBe(b)
    }
  })

  it('feudReach 是自反可达集', () => {
    for (const id of ids) {
      expect(feudReach(id)).toContain(id)
    }
  })

  it('feudDistance 给最短仇怨距离，不连通给 -1', () => {
    expect(feudDistance('huolang', 'huolang')).toBe(0)
    for (const [a, b] of FEUD_EDGES) {
      expect(feudDistance(a, b)).toBe(1)
      expect(feudDistance(b, a)).toBe(1)
    }
  })

  it('未知 NPC / 原型链键守门', () => {
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(feudReach(bad)).toEqual([])
      expect(feudDistance(bad, 'huolang')).toBe(-1)
      expect(feudDistance('huolang', bad)).toBe(-1)
      expect(feudChain(bad, 'huolang')).toEqual([])
      expect(isInFeud(bad, 'huolang')).toBe(false)
      expect(feudNeighbors(bad)).toEqual([])
    }
  })

  it('isInFeud 只认有直接仇怨边', () => {
    for (const [a, b] of FEUD_EDGES) {
      expect(isInFeud(a, b)).toBe(true)
      expect(isInFeud(b, a)).toBe(true)
    }
    expect(isInFeud('huolang', 'huolang')).toBe(false)
  })

  it('feudChain 给出最短仇怨链，自链单节点', () => {
    expect(feudChain('huolang', 'huolang')).toEqual(['huolang'])
    const [a, b] = FEUD_EDGES[0]
    expect(feudChain(a, b)).toEqual([a, b])
  })

  it('feudNeighbors 列出直接仇家', () => {
    const [a, b] = FEUD_EDGES[0]
    expect(feudNeighbors(a)).toContain(b)
    expect(feudNeighbors(a)).not.toContain(a)
  })
})
