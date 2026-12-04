import { describe, expect, it } from 'vitest'
import { festivalAt, festivalExpMul } from '../shared/festival'
import { factionName, factionPowerAt, factionZoneAt } from '../shared/factionContest'
import { eventRewardFor } from '../shared/eventReward'

const EMPTY = { exp: 0, wuzhu: 0, sources: [] }

describe('eventReward 变异硬化', () => {
  it('负数与字符串的参与计数按 0 计，不产生负的或凭空的奖励', () => {
    expect(eventRewardFor(0, 1, { kills: -5 })).toEqual(EMPTY)
    expect(eventRewardFor(0, 1, { kills: '5' as unknown as number })).toEqual(EMPTY)
  })

  it('参与计数小数向下取整：2.5 次击杀按 2 次计五铢', () => {
    expect(eventRewardFor(0, 1, { kills: 2.5 }).wuzhu).toBe(2)
  })

  it('只占 1 带的阵营国力仍写进来源（不能要求占 2 带以上）', () => {
    const hold = factionZoneAt(0, 'creek')
    expect(hold).not.toBeNull()
    const power = factionPowerAt(0, hold!.holder)
    expect(power.zones).toBe(1)
    const r = eventRewardFor(0, 1, { kills: 1 }, 'creek')
    expect(r.sources).toContain(`${factionName(hold!.holder)}国国力 ×${power.expMul.toFixed(2)}`)
  })

  it('活动倍率使经验非整数时向下取整（不进位）', () => {
    let found: { tick: number; n: number } | null = null
    for (let t = 0; t < 2_000_000 && found === null; t++) {
      if (festivalAt(t) === null) continue
      const m = festivalExpMul(t)
      for (const n of [1, 2, 3, 4, 5]) {
        if (!Number.isInteger(2 * n * m)) {
          found = { tick: t, n }
          break
        }
      }
    }
    expect(found).not.toBeNull()
    const { tick, n } = found!
    expect(eventRewardFor(tick, 1, { kills: n }).exp).toBe(Math.floor(2 * n * festivalExpMul(tick)))
  })
})
