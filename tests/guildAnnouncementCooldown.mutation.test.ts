import { describe, expect, it } from 'vitest'
import { ANNOUNCEMENT_COOLDOWN_MS, announcementPublishCheck } from '../shared/guildAnnouncementCooldown'

describe('guildAnnouncementCooldown 变异硬化', () => {
  it('冷却恰好走完时可以发布，等待秒数为 0 而不是 1', () => {
    expect(announcementPublishCheck(0, ANNOUNCEMENT_COOLDOWN_MS)).toEqual({ ok: true, waitSec: 0, reason: '' })
  })
})
