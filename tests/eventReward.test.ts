import { describe, it, expect } from 'vitest'
import { TICK_RATE } from '../shared/constants'
import { FESTIVAL } from '../shared/festival'
import { eventRewardFor, EVENT_RATE } from '../shared/eventReward'

const DOUBLE_EXP_TICK = TICK_RATE * FESTIVAL.slotS * 0.5
const QUIET_TICK = TICK_RATE * FESTIVAL.slotS + TICK_RATE * FESTIVAL.slotS * 0.5

const ONE = { kills: 1, elites: 1, gathered: 1, bounties: 1, bossHits: 1 }

describe('事件参与奖励账本（纯派生）', () => {
  it('没有参与就没有奖励，也不列来源', () => {
    const r = eventRewardFor(DOUBLE_EXP_TICK, 10, {})
    expect(r.exp).toBe(0)
    expect(r.wuzhu).toBe(0)
    expect(r.sources).toEqual([])
  })

  it('基础奖励逐项按表计，经验与五铢互不串线', () => {
    const r = eventRewardFor(QUIET_TICK, 10, ONE)
    const expectExp = EVENT_RATE.kills.exp + EVENT_RATE.elites.exp + EVENT_RATE.gathered.exp
      + EVENT_RATE.bounties.exp + EVENT_RATE.bossHits.exp
    expect(r.exp).toBe(expectExp)
    expect(r.wuzhu).toBe(EVENT_RATE.kills.wuzhu + EVENT_RATE.elites.wuzhu
      + EVENT_RATE.gathered.wuzhu + EVENT_RATE.bounties.wuzhu + EVENT_RATE.bossHits.wuzhu)
  })

  it('双倍经验活动把经验翻倍，五铢不动，并列出来源', () => {
    const r = eventRewardFor(DOUBLE_EXP_TICK, 10, ONE)
    const base = eventRewardFor(QUIET_TICK, 10, ONE)
    expect(r.exp).toBe(base.exp * 2)
    expect(r.wuzhu).toBe(base.wuzhu)
    expect(r.sources.some((s) => s.includes('修业良机'))).toBe(true)
  })

  it('阵营国力在活动之上继续加成，且两者可叠加', () => {
    const plain = eventRewardFor(DOUBLE_EXP_TICK, 10, ONE)
    const withFaction = eventRewardFor(DOUBLE_EXP_TICK, 10, ONE, 'bamboo')
    expect(withFaction.exp).toBeGreaterThan(plain.exp)
    expect(Number.isFinite(withFaction.exp)).toBe(true)
  })

  it('坏输入一律退化：负/NaN/∞ 计数、坏 tick、未知地带不产出 NaN', () => {
    for (const p of [ONE, { kills: -5, elites: NaN, gathered: Infinity, bounties: -Infinity } as any]) {
      const r = eventRewardFor(NaN, NaN, p, 'nope' as any)
      expect(Number.isFinite(r.exp)).toBe(true)
      expect(Number.isFinite(r.wuzhu)).toBe(true)
      expect(r.exp).toBeGreaterThanOrEqual(0)
      expect(r.wuzhu).toBeGreaterThanOrEqual(0)
    }
  })

  it('同一输入恒定，所有字段都是整数', () => {
    const a = eventRewardFor(DOUBLE_EXP_TICK, 10, ONE, 'ruins')
    expect(a).toEqual(eventRewardFor(DOUBLE_EXP_TICK, 10, ONE, 'ruins'))
    expect(Number.isInteger(a.exp)).toBe(true)
    expect(Number.isInteger(a.wuzhu)).toBe(true)
  })
})
