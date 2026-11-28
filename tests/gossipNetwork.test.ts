import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import {
  GOSSIP, gossipAbout, gossipFrom, reliabilityOf, gossipLine, gossipTargets,
} from '../shared/relation/gossipNetwork'

describe('NPC 八卦网', () => {
  it('每名 NPC 都有八卦条目，字段齐全', () => {
    for (const p of NPC_PROFILES) {
      const list = GOSSIP[p.id]
      expect(list.length).toBeGreaterThan(0)
      for (const g of list) {
        expect(g.about.length).toBeGreaterThan(0)
        expect(g.text.length).toBeGreaterThan(0)
        expect(g.reliability).toBeGreaterThanOrEqual(0)
        expect(g.reliability).toBeLessThanOrEqual(100)
      }
    }
  })

  it('gossipAbout 按被议论者查询，未知给空数组', () => {
    for (const p of NPC_PROFILES) {
      const target = GOSSIP[p.id][0].about
      expect(gossipAbout(target).length).toBeGreaterThan(0)
    }
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(gossipAbout(bad)).toEqual([])
      expect(gossipFrom(bad)).toEqual([])
      expect(gossipLine(bad)).toBe('')
      expect(reliabilityOf(bad)).toBe(0)
      expect(gossipTargets(bad)).toEqual([])
    }
  })

  it('gossipFrom 返回消息的副本', () => {
    const list = gossipFrom('huolang')
    expect(list.length).toBe(GOSSIP.huolang.length)
    list.push({ about: '污染', text: '污染', reliability: 1 })
    expect(gossipFrom('huolang').length).toBe(GOSSIP.huolang.length)
  })

  it('reliabilityOf 是该来源八卦可信度的平均值', () => {
    for (const p of NPC_PROFILES) {
      const list = gossipFrom(p.id)
      const avg = list.reduce((s, g) => s + g.reliability, 0) / list.length
      expect(reliabilityOf(p.id)).toBeCloseTo(avg, 6)
    }
  })

  it('gossipTargets 列出被议论者，去重', () => {
    for (const p of NPC_PROFILES) {
      const targets = gossipTargets(p.id)
      expect(new Set(targets).size).toBe(targets.length)
    }
  })

  it('gossipLine 含消息文本，未知给空串', () => {
    expect(gossipLine('huolang')).toContain(GOSSIP.huolang[0].text)
  })
})
