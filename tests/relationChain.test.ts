import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import {
  CHAIN, chainBetween, chainLength, chainText, canIntroduce, chainNodes,
} from '../shared/relation/relationChain'

const ids = NPC_PROFILES.map((p) => p.id)
const ctx = (talks: number) => ({ talks })

describe('关系串联', () => {
  it('关系链表覆盖全部 NPC，邻接有效', () => {
    for (const id of ids) {
      expect(CHAIN[id]).toBeDefined()
      for (const to of CHAIN[id]) expect(ids).toContain(to)
    }
  })

  it('chainBetween 给出最短串联路径，自路径为单节点', () => {
    expect(chainBetween('huolang', 'huolang')).toEqual(['huolang'])
    for (const id of ids) {
      const path = chainBetween('huolang', id)
      expect(path.length).toBeGreaterThan(0)
      expect(path[0]).toBe('huolang')
      expect(path[path.length - 1]).toBe(id)
    }
  })

  it('未知 NPC / 原型链键给空路径', () => {
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(chainBetween(bad, 'huolang')).toEqual([])
      expect(chainText(bad, 'huolang')).toBe('')
      expect(chainLength(bad, 'huolang')).toBe(-1)
      expect(canIntroduce(bad, 'huolang', ctx(100))).toBe(false)
      expect(chainNodes(bad)).toEqual([])
    }
  })

  it('chainLength 是路径边数，不可达给 -1', () => {
    for (const id of ids) {
      expect(chainLength('huolang', id)).toBe(chainBetween('huolang', id).length - 1)
    }
  })

  it('canIntroduce 需串联可达且两端好感够', () => {
    expect(canIntroduce('huolang', 'tiejiang', ctx(10))).toBe(true)
    expect(canIntroduce('huolang', 'tiejiang', ctx(0))).toBe(false)
    expect(canIntroduce('huolang', 'nope', ctx(10))).toBe(false)
    for (const bad of [NaN, -1, Infinity, 1.5] as any[]) {
      expect(canIntroduce('huolang', 'tiejiang', ctx(bad))).toBe(false)
    }
  })

  it('chainText 连出「甲→乙→丙」', () => {
    const path = chainBetween('huolang', 'tiejiang')
    expect(chainText('huolang', 'tiejiang')).toContain(path.join('→'))
  })

  it('chainNodes 列出链上节点', () => {
    expect(chainNodes('huolang')).toContain('huolang')
  })
})
