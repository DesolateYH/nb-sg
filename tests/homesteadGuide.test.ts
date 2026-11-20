import { describe, it, expect } from 'vitest'
import {
  DEFAULT_CELL_PX,
  cellToScreen,
  rectToScreen,
  placementCells,
  categoryColor,
  layoutDrawList,
  ghostColor,
  guidePanelRows,
  guidePanelText,
} from '../client/ui/homesteadGuide'
import { homesteadGuideLines, homesteadSummary } from '../shared/homestead/summary'
import type { GridRect } from '../shared/homestead/layout'
import type { HomesteadLayout, PlacedBuilding } from '../shared/homestead/types'

const b = (id: PlacedBuilding['id'], gx: number, gy: number): PlacedBuilding => ({ id, gx, gy, level: 1 })
const home = (buildings: PlacedBuilding[]): HomesteadLayout => ({ buildings, expansions: 0 })

describe('家园客户端图元（纯数据）', () => {
  it('cellToScreen 是网格到局部像素的线性映射，坏输入退化为 0', () => {
    expect(cellToScreen(0, 0)).toEqual({ x: 0, y: 0 })
    expect(cellToScreen(3, 5)).toEqual({ x: 3 * DEFAULT_CELL_PX, y: 5 * DEFAULT_CELL_PX })
    expect(cellToScreen(2, 2, 40)).toEqual({ x: 80, y: 80 })
    expect(cellToScreen(Number.NaN, 3)).toEqual({ x: 0, y: 3 * DEFAULT_CELL_PX })
    expect(cellToScreen(1, 2, 0)).toEqual({ x: DEFAULT_CELL_PX, y: 2 * DEFAULT_CELL_PX })
  })

  it('rectToScreen 用占地换像素尺寸；坏矩形返回 null', () => {
    const r: GridRect = { gx: 1, gy: 2, w: 3, h: 2 }
    expect(rectToScreen(r)).toEqual({ x: DEFAULT_CELL_PX, y: 2 * DEFAULT_CELL_PX, w: 3 * DEFAULT_CELL_PX, h: 2 * DEFAULT_CELL_PX })
    expect(rectToScreen(null as never)).toBeNull()
    expect(rectToScreen({ gx: 0, gy: 0, w: 0, h: 1 })).toBeNull()
  })

  it('placementCells 枚举矩形覆盖的每一格，坏输入为空', () => {
    expect(placementCells({ gx: 1, gy: 2, w: 2, h: 3 })).toEqual([
      { gx: 1, gy: 2 }, { gx: 2, gy: 2 },
      { gx: 1, gy: 3 }, { gx: 2, gy: 3 },
      { gx: 1, gy: 4 }, { gx: 2, gy: 4 },
    ])
    expect(placementCells({ gx: 0, gy: 0, w: 0, h: 0 })).toEqual([])
    expect(placementCells(null as never)).toEqual([])
  })

  it('每类一个 24 位颜色，坏 id 退化为灰色', () => {
    const cats = ['zhuzhai', 'liangtian', 'changshe', 'zhusi', 'cangku', 'shiliu']
    const colors = cats.map(categoryColor)
    expect(new Set(colors).size).toBe(cats.length)
    for (const c of colors) {
      expect(Number.isInteger(c)).toBe(true)
      expect(c).toBeGreaterThanOrEqual(0)
      expect(c).toBeLessThanOrEqual(0xffffff)
    }
    expect(categoryColor('nope' as never)).toBe(0x808080)
  })

  it('layoutDrawList 从布局生成画法清单，跳过坏条目且保留顺序', () => {
    const l = home([b('zhuzhai', 0, 0), null as never, b('liangtian', 4, 0)])
    const list = layoutDrawList(l)
    expect(list).toHaveLength(2)
    expect(list[0].name).toBe('主宅')
    expect(list[1].name).toBe('良田')
    expect(list[0].rect.w).toBe(3 * DEFAULT_CELL_PX)
    expect(layoutDrawList(null as never)).toEqual([])
  })

  it('ghostColor 用颜色区分可放与不可放', () => {
    expect(ghostColor(true)).not.toBe(ghostColor(false))
    expect(Number.isInteger(ghostColor(true))).toBe(true)
  })

  it('面板行来自 summary，无 NaN/undefined 且关键数字在列', () => {
    const rows = guidePanelRows(homesteadSummary(home([b('zhuzhai', 0, 0)]), { visits: 1 }))
    expect(rows.length).toBeGreaterThan(0)
    for (const r of rows) {
      expect(r.label.length).toBeGreaterThan(0)
      expect(String(r.value)).not.toContain('NaN')
      expect(String(r.value)).not.toContain('undefined')
    }
    expect(rows.map((r) => r.value).join(' ')).toContain('1 级')
  })

  it('guidePanelText 与 shared 的文案逐字一致', () => {
    const s = homesteadSummary(home([b('liangtian', 0, 0)]), { visits: 2 })
    expect(guidePanelText(s)).toEqual(homesteadGuideLines(s))
  })
})
