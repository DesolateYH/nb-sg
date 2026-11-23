import { describe, it, expect } from 'vitest'
import { TICK_RATE } from '../shared/constants'
import { RARE_ELITE_CYCLE_S } from '../shared/rareElite'
import { rareEliteNotice } from '../shared/rareEliteNotice'
import { worldStatusExLine } from '../client/ui/worldStatusEx'
import { worldStatusRareEliteLine } from '../client/ui/worldStatusRareElite'

describe('世界状态行附稀有精英', () => {
  it('原状态行 + 稀有精英公告', () => {
    const line = worldStatusRareEliteLine(0, 'scree')
    expect(line).toContain(worldStatusExLine(0, 'scree'))
    expect(line).toContain(rareEliteNotice(0))
  })

  it('换周期公告跟着变 —— 追猎目标更新', () => {
    const period = TICK_RATE * RARE_ELITE_CYCLE_S
    const a = worldStatusRareEliteLine(0, 'scree')
    let changed = false
    for (let k = 1; k < 8; k++) {
      if (worldStatusRareEliteLine(k * period, 'scree') !== a) { changed = true; break }
    }
    expect(changed).toBe(true)
  })

  it('非有限 tick 也不漏 NaN/undefined', () => {
    for (const bad of [NaN, Infinity, -Infinity, -1]) {
      const line = worldStatusRareEliteLine(bad, 'creek')
      expect(line.length).toBeGreaterThan(0)
      expect(line).not.toMatch(/NaN|undefined/)
    }
  })
})
