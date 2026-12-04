import { describe, expect, it } from 'vitest'
import { miniAoiRing, miniBandLine, miniEdgeHint, miniNorthMark, miniViewFrame, miniZoneTagsFor } from '../client/ui/minimapOverlay'
import { bandMarks } from '../client/ui/worldMap'
import { MAP_H, MAP_W } from '../shared/constants'
import type { Rect } from '../client/ui/hudLayout'

// 变异硬化：钉住小地图叠加层的守门边界、轴比例与夹取端点。
const SQ: Rect = { x: 100, y: 20, w: 168, h: 168 }
const NO_RING = { cx: 0, cy: 0, r: 0 }

describe('minimapOverlay — 变异硬化', () => {
  it('AOI 圈：缺 y 的小地图框不画（不得产出 NaN 圆心）', () => {
    const r: Rect = { x: 0, y: NaN, w: 168, h: 168 }
    expect(miniAoiRing(r, { x: 100, y: 100 })).toEqual(NO_RING)
  })

  it('AOI 圈：零宽小地图框不画，且不沿用框的 x/y 偏移', () => {
    const r: Rect = { x: 5, y: 7, w: 0, h: 168 }
    expect(miniAoiRing(r, { x: 100, y: 100 })).toEqual(NO_RING)
  })

  it('AOI 圈：圆心 x、y 都按 rect.w 缩放（小地图口径，不随 h 变）', () => {
    const r: Rect = { x: 5, y: 7, w: 168, h: 84 }
    const ring = miniAoiRing(r, { x: 0, y: 4800 })
    expect(ring.cx).toBe(5)
    expect(ring.cy).toBeCloseTo(7 + 84)
  })

  it('AOI 圈：自身 x 越出图左缘时钳到 0，圆心精确落在框左缘', () => {
    const ring = miniAoiRing(SQ, { x: -5000, y: 0 })
    expect(ring.cx).toBe(SQ.x)
  })

  it('AOI 圈：自身 y 越出图下缘时钳到 MAP_H，圆心精确落在框下缘', () => {
    const ring = miniAoiRing(SQ, { x: 0, y: MAP_H })
    expect(ring.cy).toBe(SQ.y + SQ.w)
  })

  it('朝北标记：零宽小地图框不画', () => {
    expect(miniNorthMark({ x: 100, y: 20, w: 0, h: 168 })).toBeNull()
  })

  it('视野框：零高的框返回 null（只看宽度守门会漏）', () => {
    // 镜头在图下方之外：框宽 > 0、框高 = 0，应整框不画
    expect(miniViewFrame(SQ, { x: 0, y: MAP_H + 1000, w: 100, h: 500 })).toBeNull()
  })

  it('边缘提示：离边恰好 600 步仍提示，601 步不提示', () => {
    expect(miniEdgeHint(600, MAP_H / 2)).not.toBe('')
    expect(miniEdgeHint(601, MAP_H / 2)).toBe('')
  })

  it('四带字标：字标 y 按小地图高度正投影（与全屏地图 bandMarks 同一锚点）', () => {
    const size = 168
    const tags = miniZoneTagsFor(size)
    const marks = bandMarks()
    expect(tags.length).toBe(marks.length)
    tags.forEach((t, i) => {
      expect(t.x).toBeCloseTo((marks[i].x / MAP_W) * size, 5)
      expect(t.y).toBeCloseTo((marks[i].y / MAP_H) * size, 5)
    })
  })

  it('带名行：坏坐标返回空串（整行隐藏），不退化成半句', () => {
    expect(miniBandLine(NaN, 0)).toBe('')
  })
})
