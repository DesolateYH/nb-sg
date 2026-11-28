import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import { TOPIC_TABOOS, isTopicTaboo, tabooReason, tabooLine, tabooCount, topicTabooIds } from '../shared/dialogueview/dialogueTopicTaboo'

describe('话题禁忌', () => {
  it('每人都有话题禁忌表', () => {
    for (const p of NPC_PROFILES) {
      const table = TOPIC_TABOOS[p.id]
      expect(Object.keys(table).length).toBeGreaterThan(0)
      for (const r of Object.values(table)) expect(r.length).toBeGreaterThan(0)
    }
  })

  it('isTopicTaboo 双向守门', () => {
    const topic = Object.keys(TOPIC_TABOOS.huolang)[0]
    expect(isTopicTaboo('huolang', topic)).toBe(true)
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(isTopicTaboo(bad, topic)).toBe(false)
      expect(isTopicTaboo('huolang', bad)).toBe(false)
      expect(tabooReason(bad, topic)).toBe('')
      expect(tabooLine(bad)).toBe('')
      expect(tabooCount(bad)).toBe(0)
    }
  })

  it('topicTabooIds 覆盖全部', () => {
    expect(topicTabooIds()).toEqual(NPC_PROFILES.map((p) => p.id))
  })

  it('tabooReason 按话题取', () => {
    const topic = Object.keys(TOPIC_TABOOS.huolang)[0]
    expect(tabooReason('huolang', topic)).toBe(TOPIC_TABOOS.huolang[topic])
    expect(tabooReason('huolang', 'nope')).toBe('')
  })

  it('tabooCount / tabooLine 守门', () => {
    for (const p of NPC_PROFILES) expect(tabooCount(p.id)).toBe(Object.keys(TOPIC_TABOOS[p.id]).length)
    expect(tabooLine('huolang').length).toBeGreaterThan(0)
  })
})
