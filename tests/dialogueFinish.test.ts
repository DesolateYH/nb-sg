import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import {
  FINISHES, finishOf, finishLine, finishScore, isWarmFinish, finishTiers,
} from '../shared/dialogueview/dialogueFinish'

describe('对话收尾', () => {
  it('每人都有收尾台词', () => {
    for (const p of NPC_PROFILES) {
      expect(Object.keys(FINISHES[p.id]).length).toBeGreaterThan(0)
      for (const v of Object.values(FINISHES[p.id])) expect(v.text.length).toBeGreaterThan(0)
    }
  })

  it('finishOf 按档取，未知给 null', () => {
    const tier = finishTiers('huolang')[0]
    expect(finishOf('huolang', tier)).toEqual(FINISHES.huolang[tier])
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(finishOf(bad, tier)).toBeNull()
      expect(finishLine(bad, tier)).toBe('')
      expect(finishScore(bad, tier)).toBe(0)
      expect(isWarmFinish(bad, tier)).toBe(false)
      expect(finishTiers(bad)).toEqual([])
    }
    expect(finishOf('huolang', 'nope')).toBeNull()
  })

  it('finishScore 与档一致', () => {
    for (const p of NPC_PROFILES) {
      for (const t of finishTiers(p.id)) {
        expect(finishScore(p.id, t)).toBe(FINISHES[p.id][t].score)
      }
    }
  })

  it('isWarmFinish 只认正分档', () => {
    const warm = finishTiers('huolang').find((t) => FINISHES.huolang[t].score > 0)!
    expect(isWarmFinish('huolang', warm)).toBe(true)
    expect(isWarmFinish('huolang', 'nope')).toBe(false)
  })

  it('finishLine 含台词', () => {
    const t = finishTiers('huolang')[0]
    expect(finishLine('huolang', t)).toContain(FINISHES.huolang[t].text)
  })
})
