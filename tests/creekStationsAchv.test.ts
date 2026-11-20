import { describe, it, expect } from 'vitest'
import { WAYSTATIONS } from '../shared/waystation'
import { ringAt } from '../shared/map'
import { CREEK_STATIONS_ACHIEVEMENT, creekStationProgress, CREEK_STATION_IDS } from '../shared/creekStationsAchv'

describe('溪谷四驿成就', () => {
  it('溪谷恰有四座驿站，成就目标为 4', () => {
    expect(CREEK_STATION_IDS).toHaveLength(4)
    expect(CREEK_STATIONS_ACHIEVEMENT.id).toBe('visitCreekStations')
    expect(/\d/.test(CREEK_STATIONS_ACHIEVEMENT.desc)).toBe(true)
    expect(creekStationProgress([]).need).toBe(4)
  })

  it('四座都踏勘才算达成', () => {
    expect(creekStationProgress(CREEK_STATION_IDS).got).toBe(4)
    expect(creekStationProgress(CREEK_STATION_IDS).got).toBe(creekStationProgress(CREEK_STATION_IDS).need)
    expect(creekStationProgress(CREEK_STATION_IDS.slice(0, 3)).got).toBe(3)
  })

  it('驿站坐标按 ringAt 归溪谷，不另抄一份', () => {
    for (const id of CREEK_STATION_IDS) {
      const w = WAYSTATIONS.find((x) => x.id === id)!
      expect(ringAt(w.x, w.y)).toBe('creek')
    }
  })

  it('重复/未知 id 不凑数，非数组退化 0', () => {
    expect(creekStationProgress(['cun', 'cun', 'toString']).got).toBe(0)
    expect(creekStationProgress([CREEK_STATION_IDS[0], CREEK_STATION_IDS[0]]).got).toBe(1)
    for (const bad of [null, undefined, 42, 'xigu1'] as any[]) {
      expect(creekStationProgress(bad).got).toBe(0)
    }
  })
})
