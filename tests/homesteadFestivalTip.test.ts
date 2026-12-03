import { describe, expect, it } from 'vitest'
import { TICK_RATE } from '../shared/constants'
import { FESTIVAL, FESTIVAL_IDS, festivalName } from '../shared/festival'
import { homesteadFestivalTip } from '../shared/homestead/festivalTip'

const SLOT_TICKS = TICK_RATE * FESTIVAL.slotS

describe('homesteadFestivalTip 节令家园提示', () => {
  it('活动槽位内给出活动名、剩余秒数与家园提示', () => {
    const t = homesteadFestivalTip(0)
    expect(t).not.toBeNull()
    expect(t!.id).toBe('doubleExp')
    expect(t!.name).toBe(festivalName('doubleExp'))
    expect(t!.remainS).toBe(FESTIVAL.slotS)
    expect(t!.tip.length).toBeGreaterThan(0)
  })

  it('空档槽位给 null，不硬凑提示', () => {
    expect(homesteadFestivalTip(SLOT_TICKS * 1)).toBeNull()
    expect(homesteadFestivalTip(SLOT_TICKS * 3)).toBeNull()
  })

  it('同一循环内不同活动槽位给出不同的活动 id', () => {
    expect(homesteadFestivalTip(SLOT_TICKS * 2)!.id).toBe('bountyBonus')
    expect(homesteadFestivalTip(SLOT_TICKS * 4)!.id).toBe('gatherBounty')
  })

  it('三个活动各有独立的家园提示文案', () => {
    const tips = FESTIVAL_IDS.map((id) => {
      const tick = SLOT_TICKS * FESTIVAL_IDS.indexOf(id) * 2
      return homesteadFestivalTip(tick)!.tip
    })
    expect(new Set(tips).size).toBe(FESTIVAL_IDS.length)
  })

  it('非有限 tick 给 null', () => {
    expect(homesteadFestivalTip(Number.NaN)).toBeNull()
    expect(homesteadFestivalTip(Number.POSITIVE_INFINITY)).toBeNull()
  })
})
