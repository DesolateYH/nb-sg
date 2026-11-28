import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import {
  ACQUAINTANCE, strengthOf, acquaintedWith, strongestAcquaintance, mapLine, relationDegrees,
} from '../shared/relation/acquaintanceMap'

const ids = NPC_PROFILES.map((p) => p.id)
const talks = { huolang: 10, tiejiang: 2, xuanshangpai: 6 }

describe('相识图谱', () => {
  it('图谱覆盖全部 NPC，自相识为满值', () => {
    for (const id of ids) expect(ACQUAINTANCE).toContain(id)
    expect(strengthOf('huolang', 'huolang', talks)).toBe(100)
  })

  it('strengthOf 由交谈次数现算并封顶 100', () => {
    expect(strengthOf('huolang', 'tiejiang', talks)).toBeGreaterThan(0)
    expect(strengthOf('huolang', 'tiejiang', { ...talks, tiejiang: 1000 })).toBe(100)
    expect(strengthOf('huolang', 'tiejiang', {})).toBe(0)
  })

  it('未知 NPC / 坏输入守门', () => {
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(strengthOf(bad, 'huolang', talks)).toBe(0)
      expect(strengthOf('huolang', bad, talks)).toBe(0)
      expect(acquaintedWith(bad, 'huolang', talks)).toBe(false)
      expect(strongestAcquaintance(bad, talks)).toBe('')
      expect(mapLine(bad, talks)).toBe('')
      expect(relationDegrees(bad, talks)).toEqual([])
    }
    for (const bad of [NaN, -1, Infinity, 1.5] as any[]) {
      expect(strengthOf('huolang', 'tiejiang', { tiejiang: bad })).toBe(0)
    }
  })

  it('acquaintedWith 只认有交情的对', () => {
    expect(acquaintedWith('huolang', 'tiejiang', talks)).toBe(true)
    expect(acquaintedWith('huolang', 'tiejiang', {})).toBe(false)
    expect(acquaintedWith('huolang', 'huolang', {})).toBe(true)
  })

  it('strongestAcquaintance 给出交情最深者', () => {
    expect(strongestAcquaintance('huolang', talks)).toBe('huolang')
    expect(strongestAcquaintance('huolang', {})).toBe('huolang')
    expect(strongestAcquaintance('nope', talks)).toBe('')
  })

  it('relationDegrees 按交情降序', () => {
    const list = relationDegrees('huolang', talks)
    expect(list.length).toBe(ids.length)
    for (let i = 1; i < list.length; i++) {
      expect(list[i - 1].strength).toBeGreaterThanOrEqual(list[i].strength)
    }
  })

  it('mapLine 含最深交情者', () => {
    expect(mapLine('huolang', talks)).toContain(strongestAcquaintance('huolang', talks))
  })
})
