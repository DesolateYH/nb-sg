import { describe, it, expect } from 'vitest'
import { TICK_RATE } from '../shared/constants'
import { rareEliteAt, RARE_ELITE_CYCLE_S, rareEliteName } from '../shared/rareElite'
import { rareEliteNotice } from '../shared/rareEliteNotice'

describe('稀有精英公告文案', () => {
  it('公告含此刻稀有精英的名号与追猎提示', () => {
    const text = rareEliteNotice(0)
    const r = rareEliteAt(0)!
    expect(text).toContain(r.name)
    expect(text).toContain('稀有')
  })

  it('跨周期公告跟着名号变 —— 换一只时公告也换', () => {
    const period = TICK_RATE * RARE_ELITE_CYCLE_S
    const a = rareEliteNotice(0)
    let changed = false
    for (let k = 1; k < 8; k++) {
      if (rareEliteNotice(k * period) !== a) { changed = true; break }
    }
    expect(changed).toBe(true)
  })

  it('非有限/负 tick 也给出完整公告，不漏 NaN/undefined', () => {
    for (const bad of [NaN, Infinity, -Infinity, -1]) {
      const text = rareEliteNotice(bad)
      expect(text.length).toBeGreaterThan(0)
      expect(text).not.toMatch(/NaN|undefined/)
    }
  })
})
