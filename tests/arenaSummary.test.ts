import { describe, expect, it } from 'vitest'
import { SEASON_EPOCH_MS, SEASON_MS } from '../shared/arenaSeason'
import type { SettlementResult } from '../shared/arenaSettlement'
import { arenaProfile, arenaResultLine } from '../shared/arenaSummary'

describe('arena summary (pure aggregation)', () => {
  it('arenaProfile aggregates rank, reward, leaderboard badge and season', () => {
    const p = arenaProfile(1300, 12, 3, SEASON_EPOCH_MS)
    expect(p.rating).toBe(1300)
    expect(p.wins).toBe(12)
    expect(p.tierId).toBe('gold')
    expect(p.tierName).toBe('黄金')
    expect(p.division).toBe(3)
    expect(p.label).toBe('黄金 III')
    expect(p.title).toBe('黄金骑士')
    expect(p.coins).toBe(200)
    expect(p.lbBadge).toBe('前三')
    expect(p.seasonIndex).toBe(1)
    expect(p.seasonRemainingMs).toBe(SEASON_MS)
  })

  it('arenaProfile keeps every field finite for corrupt inputs', () => {
    const p = arenaProfile(NaN, NaN, NaN, NaN)
    expect(p.rating).toBe(0)
    expect(p.wins).toBe(0)
    expect(p.tierId).toBe('')
    expect(p.label).toBe('')
    expect(p.title).toBe('')
    expect(p.coins).toBe(0)
    expect(p.lbBadge).toBe('')
    expect(p.seasonIndex).toBe(0)
    expect(p.seasonRemainingMs).toBe(0)
  })

  it('arenaProfile handles a top-ranked king player', () => {
    const p = arenaProfile(2000, 50, 1, SEASON_EPOCH_MS)
    expect(p.label).toBe('王者')
    expect(p.lbBadge).toBe('榜首')
    expect(p.coins).toBe(1000)
  })

  it('arenaResultLine formats a win with streak bonus', () => {
    const r: SettlementResult = { ratingBefore: 1000, ratingAfter: 1020, delta: 20, streakAfter: 3, bonus: 4 }
    expect(arenaResultLine(r, true)).toBe('胜 +20 分（含连胜 +4） → 1020')
  })

  it('arenaResultLine formats a loss without bonus', () => {
    const r: SettlementResult = { ratingBefore: 1000, ratingAfter: 984, delta: -16, streakAfter: 0, bonus: 0 }
    expect(arenaResultLine(r, false)).toBe('负 -16 分 → 984')
  })

  it('arenaResultLine drops the bonus clause when there is none on a win', () => {
    const r: SettlementResult = { ratingBefore: 1000, ratingAfter: 1016, delta: 16, streakAfter: 1, bonus: 0 }
    expect(arenaResultLine(r, true)).toBe('胜 +16 分 → 1016')
  })
})
