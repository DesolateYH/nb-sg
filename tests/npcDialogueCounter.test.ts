import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import { COUNTER, talksOf, totalTalks, mostTalked, counterLine, counterIds } from '../shared/social/npcDialogueCounter'

const ids = NPC_PROFILES.map((p) => p.id)
const talks = { huolang: 5, tiejiang: 2, xuanshangpai: 8 }

describe('对话次数统计', () => {
  it('计数器覆盖全部 NPC', () => {
    expect(COUNTER).toEqual(ids)
    expect(counterIds()).toEqual(ids)
  })

  it('talksOf 取次数，坏值归零，未知给 0', () => {
    expect(talksOf(talks, 'huolang')).toBe(5)
    expect(talksOf(talks, 'nope')).toBe(0)
    expect(talksOf(talks, 'toString')).toBe(0)
    expect(talksOf({ huolang: NaN }, 'huolang')).toBe(0)
    expect(talksOf({ huolang: -1 }, 'huolang')).toBe(0)
    expect(talksOf({ huolang: 1.5 }, 'huolang')).toBe(0)
  })

  it('totalTalks 合计全部次数', () => {
    expect(totalTalks(talks)).toBe(15)
    expect(totalTalks({})).toBe(0)
    expect(totalTalks(null as any)).toBe(0)
  })

  it('mostTalked 给出次数最多的 NPC', () => {
    expect(mostTalked(talks)).toBe('xuanshangpai')
    expect(mostTalked({})).toBe(ids[0])
  })

  it('counterLine 含姓名与次数', () => {
    const line = counterLine(talks, 'huolang')
    expect(line).toContain('huolang')
    expect(line).toContain('5')
    expect(counterLine(talks, 'nope')).toBe('')
  })
})
