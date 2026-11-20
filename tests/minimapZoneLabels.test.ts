import { describe, expect, it } from 'vitest'
import { minimapZoneLabels, MINI_ZONE_SHORT } from '../client/ui/minimapZoneLabels'
import { bandMarks } from '../client/ui/worldMap'
import { MAP_H, MAP_W } from '../shared/constants'
import type { Rect } from '../client/ui/hudLayout'

const RECT: Rect = { x: 100, y: 20, w: 168, h: 168 }

describe('minimapZoneLabels — 小地图上的四带地名', () => {
  it('四带各一个字标，世界锚点从 bandMarks 现算', () => {
    const tags = minimapZoneLabels(RECT)
    const bands = bandMarks()
    expect(tags).toHaveLength(4)
    expect(new Set(tags.map((t) => t.band)).size).toBe(4)
    tags.forEach((t, i) => {
      expect(t.band).toBe(bands[i].band)
      expect(t.text).toBe(MINI_ZONE_SHORT[bands[i].band])
      expect(t.x).toBeCloseTo(RECT.x + (bands[i].x / MAP_W) * RECT.w)
      expect(t.y).toBeCloseTo(RECT.y + (bands[i].y / MAP_H) * RECT.h)
    })
  })

  it('每个标签都落在小地图方框内', () => {
    for (const t of minimapZoneLabels(RECT)) {
      expect(t.x).toBeGreaterThanOrEqual(RECT.x)
      expect(t.x).toBeLessThanOrEqual(RECT.x + RECT.w)
      expect(t.y).toBeGreaterThanOrEqual(RECT.y)
      expect(t.y).toBeLessThanOrEqual(RECT.y + RECT.h)
    }
  })

  it('坏方框返回空数组，不画出 NaN 坐标', () => {
    expect(minimapZoneLabels({ x: NaN, y: 0, w: 10, h: 10 })).toEqual([])
    expect(minimapZoneLabels({ x: 0, y: 0, w: 0, h: 10 })).toEqual([])
    expect(minimapZoneLabels({ x: 0, y: 0, w: 10, h: Infinity })).toEqual([])
  })

  it('有限但溢出的方框：投影出 Infinity 时整批返回空', () => {
    // x + w 溢出成 Infinity，投影坐标不再是有限数 —— 不能喂给 Graphics
    expect(minimapZoneLabels({ x: Number.MAX_VALUE, y: 0, w: Number.MAX_VALUE, h: 10 })).toEqual([])
  })
})
