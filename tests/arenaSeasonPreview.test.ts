import { describe, expect, it } from 'vitest'
import { seasonPreviewLine, seasonRewardRows } from '../shared/arenaSeasonPreview'

describe('arena season reward preview (demo-created amounts)', () => {
  it('previews tier coins plus rank coins with the tier title', () => {
    expect(seasonPreviewLine(1250, 0)).toBe('本季预计 200 金币（段位 200 + 名次 0）· 黄金骑士')
    expect(seasonPreviewLine(1250, 2)).toBe('本季预计 700 金币（段位 200 + 名次 500）· 黄金骑士')
    expect(seasonPreviewLine(1150, 0)).toBe('本季预计 100 金币（段位 100 + 名次 0）· 白银勇士')
  })

  it('an unranked, very low rating still previews the bottom tier', () => {
    expect(seasonPreviewLine(-50, 0)).toBe('本季预计 50 金币（段位 50 + 名次 0）· 青铜斗士')
  })

  it('non-finite ratings give an empty preview', () => {
    expect(seasonPreviewLine(NaN, 1)).toBe('')
    expect(seasonPreviewLine(Infinity, 1)).toBe('')
  })

  it('seasonRewardRows lists every tier from low to high with its reward', () => {
    const rows = seasonRewardRows()
    expect(rows).toHaveLength(6)
    expect(rows[0]).toEqual({
      tierId: 'bronze',
      tierName: '青铜',
      minRating: 0,
      coins: 50,
      title: '青铜斗士',
    })
    expect(rows[rows.length - 1]).toEqual({
      tierId: 'king',
      tierName: '王者',
      minRating: 1800,
      coins: 1000,
      title: '竞技之王',
    })
    for (let i = 1; i < rows.length; i++) {
      expect(rows[i].minRating).toBeGreaterThan(rows[i - 1].minRating)
      expect(rows[i].coins).toBeGreaterThan(rows[i - 1].coins)
    }
  })
})
