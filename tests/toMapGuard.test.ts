import { describe, expect, it } from 'vitest'
import { toMap, worldMapLayout } from '../client/ui/worldMap'

/**
 * 世界坐标 → 全屏图像素。坏快照里坐标可能是 NaN/Infinity，直接除会得到
 * NaN 像素，喂给 Graphics 静默画坏（圈/点整个消失，或画到 NaN 处）。
 * 退化成地图左上角，不产出 NaN。
 */

const layout = worldMapLayout(1280, 720)

describe('toMap 坏输入守门', () => {
  it('正常坐标逐像素不变', () => {
    expect(toMap(4800, 4800, layout)).toEqual({
      x: layout.x + layout.size / 2, y: layout.y + layout.size / 2,
    })
  })

  it('非有限坐标退化到地图左上角，不产出 NaN', () => {
    expect(toMap(NaN, 100, layout)).toEqual({ x: layout.x, y: layout.y + (100 / 9600) * layout.size })
    const bad = toMap(Infinity, NaN, layout)
    expect(Number.isFinite(bad.x) && Number.isFinite(bad.y)).toBe(true)
  })

  it('坏布局也不产出 NaN', () => {
    const bad = toMap(100, 100, { ...layout, size: NaN, x: NaN })
    expect(Number.isFinite(bad.x) && Number.isFinite(bad.y)).toBe(true)
  })
})
