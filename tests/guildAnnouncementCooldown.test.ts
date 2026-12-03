import { describe, it, expect } from 'vitest'
import { announcementPublishCheck, ANNOUNCEMENT_COOLDOWN_MS } from '../shared/guildAnnouncementCooldown'

describe('帮会公告发布冷却（guildAnnouncementCooldown）', () => {
  it('冷却为 5 分钟（demo 自创）', () => {
    expect(ANNOUNCEMENT_COOLDOWN_MS).toBe(5 * 60 * 1000)
  })

  it('从未发布过可以直接发', () => {
    expect(announcementPublishCheck(null, 1_000)).toEqual({ ok: true, waitSec: 0, reason: '' })
  })

  it('冷却期内不可发，剩余秒数向上取整并给出可读原因', () => {
    const last = 0
    const now = ANNOUNCEMENT_COOLDOWN_MS - 1500
    const r = announcementPublishCheck(last, now)
    expect(r.ok).toBe(false)
    expect(r.waitSec).toBe(2)
    expect(r.reason).toContain('2 秒')
  })

  it('冷却恰好结束的那一刻即可发（边界含端点）', () => {
    expect(announcementPublishCheck(0, ANNOUNCEMENT_COOLDOWN_MS).ok).toBe(true)
    expect(announcementPublishCheck(0, ANNOUNCEMENT_COOLDOWN_MS - 1).ok).toBe(false)
  })

  it('时钟回拨（上次发布时刻在未来）按整段冷却处理，不会被放行', () => {
    const r = announcementPublishCheck(10_000, 5_000)
    expect(r.ok).toBe(false)
    expect(r.waitSec).toBe(ANNOUNCEMENT_COOLDOWN_MS / 1000)
  })

  it('当前时间非有限时 fail-closed：不放行，且不抛错', () => {
    for (const now of [NaN, Infinity, -Infinity]) {
      expect(() => announcementPublishCheck(null, now)).not.toThrow()
      const r = announcementPublishCheck(null, now)
      expect(r.ok).toBe(false)
      expect(r.waitSec).toBe(0)
      expect(r.reason.length).toBeGreaterThan(0)
    }
  })

  it('上次发布时刻非有限视为无记录，不把坏数据变成永久禁言', () => {
    expect(announcementPublishCheck(NaN, 1_000).ok).toBe(true)
    expect(announcementPublishCheck(Infinity, 1_000).ok).toBe(true)
  })

  it('极端有限差值（时间跨度溢出成无穷）给出有限的等待秒数', () => {
    const r = announcementPublishCheck(1e308, -1e308)
    expect(Number.isFinite(r.waitSec)).toBe(true)
    expect(r.waitSec).toBe(ANNOUNCEMENT_COOLDOWN_MS / 1000)
    expect(announcementPublishCheck(-1e308, 1e308).ok).toBe(true)
  })
})
