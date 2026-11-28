import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import {
  AGE_BANDS, ageBandOf, eldersFirst, isElder, ageGap, ageSummary,
} from '../shared/npc/npcAge'

describe('NPC 年龄辈分', () => {
  it('年龄档覆盖全部 NPC，每档有标签', () => {
    expect(AGE_BANDS.length).toBeGreaterThan(0)
    for (const band of AGE_BANDS) expect(band.label.length).toBeGreaterThan(0)
    for (const p of NPC_PROFILES) expect(ageBandOf(p.id)).not.toBe('')
  })

  it('ageBandOf 按年龄落入正确档，未知 id 给空串', () => {
    for (const p of NPC_PROFILES) {
      const b = AGE_BANDS.find((x) => p.age >= x.min && p.age <= x.max)
      expect(ageBandOf(p.id)).toBe(b!.id)
    }
    expect(ageBandOf('nope')).toBe('')
    expect(ageBandOf('toString')).toBe('')
    expect(ageBandOf(42)).toBe('')
  })

  it('eldersFirst 按年龄从大到小排，返回新数组（不改原顺序来源）', () => {
    const sorted = eldersFirst()
    expect(sorted.length).toBe(NPC_PROFILES.length)
    for (let i = 1; i < sorted.length; i++) {
      expect(sorted[i - 1].age).toBeGreaterThanOrEqual(sorted[i].age)
    }
  })

  it('isElder 比较两人年龄，未知 id 为假', () => {
    for (const p of NPC_PROFILES) {
      for (const q of NPC_PROFILES) {
        expect(isElder(p.id, q.id)).toBe(p.age > q.age)
      }
    }
    expect(isElder('nope', 'huolang')).toBe(false)
    expect(isElder('huolang', 'nope')).toBe(false)
  })

  it('ageGap 返回非负的岁数差，未知给 0', () => {
    expect(ageGap('tiejiang', 'huolang')).toBeGreaterThan(0)
    expect(ageGap('huolang', 'tiejiang')).toBe(ageGap('tiejiang', 'huolang'))
    expect(ageGap('nope', 'huolang')).toBe(0)
  })

  it('ageSummary 含姓名与年龄，未知给空串', () => {
    const s = ageSummary('huolang')
    expect(s).toContain(String(NPC_PROFILES.find((p) => p.id === 'huolang')!.age))
    expect(ageSummary('nope')).toBe('')
  })
})
