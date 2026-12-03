import { describe, expect, it } from 'vitest'
import { presenceLine } from '../shared/guildPresenceLine'

describe('guildPresenceLine 花名册活跃一行', () => {
  it('按四档依次写人数，露面未知的不写进这一行', () => {
    expect(presenceLine({ online: 1, recent: 2, idle: 0, away: 3, unknown: 4 })).toBe(
      '今日在线 1 人 · 近期 2 人 · 许久未来 0 人 · 久未露面 3 人',
    )
  })

  it('四档全为 0（没有可统计的成员）时给空串', () => {
    expect(presenceLine({ online: 0, recent: 0, idle: 0, away: 0, unknown: 5 })).toBe('')
  })
})
