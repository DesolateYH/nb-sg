import { describe, it, expect } from 'vitest'
import {
  worldWeatherZones, weatherAtLandmark, weatherAtWaystation, worldWeatherSeason,
} from '../shared/world/worldWeatherIntegration'
import {
  ALL_PROVINCES, PROVINCE_SIZE, worldAt, regionAtWorld,
  provinceContentCounts, worldLandmarks, worldWaystations,
} from '../shared/world/worldBounds'
import { weatherAtWorld, type WorldWeather } from '../shared/world/worldWeather'
import { seasonAt } from '../shared/world/season'

describe('worldWeather 与既有世界数据集成', () => {
  it('九域天气分区逐行对齐内容普查与既有坐标换算', () => {
    const rows = worldWeatherZones(946)
    const census = provinceContentCounts()
    expect(rows).toHaveLength(9)
    for (let i = 0; i < rows.length; i++) {
      const r = rows[i]
      expect(r.province).toBe(ALL_PROVINCES[i])
      expect(r.landmarks).toBe(census[i].landmarks)
      expect(r.waystations).toBe(census[i].waystations)
      expect(r.towns).toBe(census[i].towns)
      expect(r.center).toEqual(worldAt(r.province, PROVINCE_SIZE / 2, PROVINCE_SIZE / 2))
      expect(r.band).toBe(regionAtWorld(r.center.x, r.center.y))
      expect(r.weather).toEqual(weatherAtWorld(r.center.x, r.center.y, 946))
    }
    expect(worldWeatherZones(946)).toEqual(rows)
  })

  it('地标 / 驿站入口按既有锚点坐标取天气，未知 id 不查', () => {
    const landmark = worldLandmarks()[0]
    const waystation = worldWaystations()[0]
    expect(weatherAtLandmark(landmark.id, 946)).toEqual(
      weatherAtWorld(landmark.x, landmark.y, 946),
    )
    expect(weatherAtWaystation(waystation.id, 946)).toEqual(
      weatherAtWorld(waystation.x, waystation.y, 946),
    )
    for (const bad of ['nope', 'toString', '', null]) {
      expect(weatherAtLandmark(bad as any, 946)).toBeNull()
      expect(weatherAtWaystation(bad as any, 946)).toBeNull()
    }
  })

  it('季节总览把四季与各域天气计数现算到一起', () => {
    const s = worldWeatherSeason(946)!
    expect(s.season).toBe(seasonAt(946).id)
    expect(s.name).toBe(seasonAt(946).name)
    expect(s.counts.clear + s.counts.rain + s.counts.fog + s.counts.dust).toBe(9)
    expect(s.text).toContain(s.name)
    expect(worldWeatherSeason(946)).toEqual(s)
    expect(worldWeatherSeason(NaN)).toBeNull()
    expect(worldWeatherSeason(-1)).toBeNull()
  })

  it('锚点天气只读：返回副本，改它不污染下次查询', () => {
    const landmark = worldLandmarks()[0]
    const first = weatherAtLandmark(landmark.id, 946) as WorldWeather
    const before = { ...first }
    ;(first as any).id = 'dust'
    ;(first as any).strength = -1
    expect(weatherAtLandmark(landmark.id, 946)).toEqual(before)
  })
})
