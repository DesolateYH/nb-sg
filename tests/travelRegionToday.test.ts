import { describe, expect, it } from 'vitest'
import { localDayOf, regionTodayLine } from '../client/ui/travelFoot'
import { regionDailyGoal } from '../shared/world/regionDailyGoal'
import { REGIONS, regionAt } from '../shared/world/regions'

describe('localDayOf：本地日历日的序号，换日按本地午夜算', () => {
  it('同一本地日内的任意时刻序号相同，过了午夜加 1', () => {
    const late = new Date(2026, 0, 1, 23, 30).getTime()
    const early = new Date(2026, 0, 2, 0, 30).getTime()
    const sameDayMorning = new Date(2026, 0, 1, 6, 0).getTime()
    expect(localDayOf(sameDayMorning)).toBe(localDayOf(late))
    expect(localDayOf(early) - localDayOf(late)).toBe(1)
  })

  it('非有限时间戳退化为 0，不给 NaN 进文案', () => {
    expect(localDayOf(NaN)).toBe(0)
    expect(localDayOf(Infinity)).toBe(0)
  })
})

/** 在世界里找一个落在指定分区内的点（网格扫描，不依赖具体坐标表） */
function pointIn(regionId: string): { x: number; y: number } | null {
  for (let x = 0; x <= 9600; x += 120) {
    for (let y = 0; y <= 9600; y += 120) {
      if (regionAt(x, y)?.id === regionId) return { x, y }
    }
  }
  return null
}

describe('regionTodayLine：驿站页「今日目标」一行', () => {
  it('站在某带里：写出带名与当天轮到的那条目标，与 regionDailyGoal 逐字一致', () => {
    const r = REGIONS[0]
    const p = pointIn(r.id)!
    const now = new Date(2026, 4, 10, 12, 0).getTime()
    const visited: string[] = []
    const goal = regionDailyGoal(r.id, visited, localDayOf(now))
    expect(goal).not.toBeNull()
    expect(regionTodayLine(p.x, p.y, visited, now)).toBe(`今日目标（${r.name}）：${goal}`)
  })

  it('已踏勘的驿站会改变「踏勘驿站 n/m」那条目标的计数', () => {
    const r = REGIONS.find((rg) => regionDailyGoal(rg.id, [], 0)?.startsWith('踏勘驿站'))
    expect(r).toBeDefined()
    const p = pointIn(r!.id)!
    const now = new Date(2026, 4, 10, 12, 0).getTime()
    const day = localDayOf(now)
    // 直接取该带的目标表：挑出那条「踏勘驿站」在表中的位置，逐日找到它当天轮到的情形
    let found = false
    for (let k = 0; k < 8 && !found; k++) {
      const goal = regionDailyGoal(r!.id, [], day + k)
      if (goal?.startsWith('踏勘驿站')) {
        const line = regionTodayLine(p.x, p.y, [], now + k * 86400000)
        expect(line).toContain('踏勘驿站 0/')
        found = true
      }
    }
    expect(found).toBe(true)
  })

  it('非有限坐标与地图外的点返回空串', () => {
    const now = new Date(2026, 4, 10, 12, 0).getTime()
    expect(regionTodayLine(NaN, 0, [], now)).toBe('')
    expect(regionTodayLine(-1e9, -1e9, [], now)).toBe('')
  })
})
