import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import { WEIGHTS, weightOf, weightLine, topTopic, isHighPriority, weightIds } from '../shared/dialogueview/dialogueTopicWeight'

describe('话题权重', () => {
  it('每人都有话题权重表', () => {
    for (const p of NPC_PROFILES) {
      const table = WEIGHTS[p.id]
      expect(Object.keys(table).length).toBeGreaterThan(0)
      for (const v of Object.values(table)) expect(v).toBeGreaterThan(0)
    }
  })

  it('weightOf 双向守门', () => {
    const topic = Object.keys(WEIGHTS.huolang)[0]
    expect(weightOf('huolang', topic)).toBe(WEIGHTS.huolang[topic])
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(weightOf(bad, topic)).toBe(0)
      expect(weightOf('huolang', bad)).toBe(0)
      expect(weightLine(bad)).toBe('')
      expect(topTopic(bad)).toBe('')
      expect(isHighPriority(bad, topic)).toBe(false)
    }
  })

  it('topTopic 给权重最高的话题', () => {
    for (const p of NPC_PROFILES) {
      const top = topTopic(p.id)
      expect(Object.keys(WEIGHTS[p.id])).toContain(top)
    }
  })

  it('isHighPriority 只认高权重', () => {
    const topic = topTopic('huolang')
    expect(isHighPriority('huolang', topic)).toBe(true)
    expect(isHighPriority('huolang', 'nope')).toBe(false)
  })

  it('weightLine 含权重', () => {
    const topic = topTopic('huolang')
    expect(weightLine('huolang')).toContain(String(WEIGHTS.huolang[topic]))
  })
})
