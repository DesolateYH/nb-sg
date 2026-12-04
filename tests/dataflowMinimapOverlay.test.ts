import { describe, expect, it } from 'vitest'
import { minimapRect } from '../client/ui/hudLayout'
import {
  miniAoiRing, miniBandLine, miniEdgeHint, miniNorthMark, miniViewFrame, miniZoneTagsFor,
} from '../client/ui/minimapOverlay'
import { MAP_H, MAP_W } from '../shared/constants'

/**
 * 数据流守门：小地图叠加层的输入形状与 GameScene.renderMinimap 一致。
 * rect 来自 minimapRect（固定 168 方块）；self 是本地预测位置 recon.local.x/y；
 * 镜头矩形是 cameras.main.worldView 的 x/y/width/height（世界单位，视口 1280×720）。
 */

const NO_INSETS = { left: 0, right: 0, top: 0, bottom: 0 }
const SELF = { x: 4970, y: 4800 } // 中心村驿所在竹林带
const CAM_1280x720 = { x: SELF.x - 640, y: SELF.y - 360, w: 1280, h: 720 }

describe('小地图叠加层：真实形状的输入得到非空的几何与文字', () => {
  const rect = minimapRect(1280, NO_INSETS, 720)

  it('窗口足够大时方框存在，且在视口内', () => {
    expect(rect).not.toBeNull()
    expect(rect!.w).toBe(168)
    expect(rect!.h).toBe(168)
  })

  it('自身圈的圆心按 9600 图映射到方框内，半径为正', () => {
    const ring = miniAoiRing(rect!, SELF)
    expect(ring.r).toBeGreaterThan(0)
    expect(ring.cx).toBeCloseTo(rect!.x + (SELF.x / MAP_W) * rect!.w, 6)
    expect(ring.cy).toBeCloseTo(rect!.y + (SELF.y / MAP_H) * rect!.h, 6)
  })

  it('镜头框按视口占全图的比例画出，宽高与 1280×720 视口成比例', () => {
    const frame = miniViewFrame(rect!, CAM_1280x720)
    expect(frame).not.toBeNull()
    expect(frame!.w).toBeCloseTo((1280 / MAP_W) * rect!.w, 6)
    expect(frame!.h).toBeCloseTo((720 / MAP_H) * rect!.h, 6)
    expect(frame!.w).toBeGreaterThan(frame!.h)
    expect(miniViewFrame(rect!, undefined)).toBeNull()
  })

  it('北字标在方框上缘正中一带', () => {
    const north = miniNorthMark(rect!)
    expect(north).not.toBeNull()
    expect(north!.x).toBeGreaterThanOrEqual(rect!.x)
    expect(north!.x).toBeLessThanOrEqual(rect!.x + rect!.w)
    expect(north!.y).toBeGreaterThanOrEqual(rect!.y)
    expect(north!.y).toBeLessThan(rect!.y + rect!.h / 2)
  })

  it('四带字标全部给出，且落在方框内（相对坐标）', () => {
    const tags = miniZoneTagsFor(168)
    expect(tags.map((t) => t.band).sort()).toEqual(['bamboo', 'creek', 'ruins', 'scree'])
    for (const t of tags) {
      expect(t.text.length).toBeGreaterThan(0)
      expect(t.x).toBeGreaterThanOrEqual(0)
      expect(t.x).toBeLessThanOrEqual(168)
      expect(t.y).toBeGreaterThanOrEqual(0)
      expect(t.y).toBeLessThanOrEqual(168)
    }
  })

  it('所在带行：竹林带写出离溪谷的步数，非空', () => {
    const line = miniBandLine(SELF.x, SELF.y)
    expect(line.startsWith('位于竹林 · 离溪谷还有 ')).toBe(true)
    expect(line).toMatch(/还有 \d+ 步$/)
  })

  it('离边提示：贴边时给出方向与步数，居中时为空串（不打扰）', () => {
    expect(miniEdgeHint(50, 4800)).toMatch(/^离\S+边 50 步$/)
    expect(miniEdgeHint(4800, 4800)).toBe('')
  })
})
