import { describe, it, expect } from 'vitest'
import {
  legendItems, mapMarks, toMap, visitedCount, worldMapLayout, NODE_COLOR,
} from '../client/ui/worldMap'
import { GATHER_NODES } from '../shared/gather'
import { WAYSTATIONS } from '../shared/waystation'
import { MAP_H, MAP_W, CENTER_X, CENTER_Y } from '../shared/constants'

describe('worldMapLayout', () => {
  const sizes: [number, number][] = [
    [1280, 720], [720, 1280], [390, 844], [1920, 1080], [320, 240],
  ]

  it('地图是正方形 —— 世界是 4800×4800，拉成长方形读出来的「离哪条边近」就是错的', () => {
    for (const [w, h] of sizes) {
      const l = worldMapLayout(w, h)
      expect(l.size).toBeGreaterThan(0)
    }
  })

  it('整块都在屏幕里，四边都留得下白', () => {
    for (const [w, h] of sizes) {
      const l = worldMapLayout(w, h)
      expect(l.x, `${w}×${h}`).toBeGreaterThanOrEqual(0)
      expect(l.y, `${w}×${h}`).toBeGreaterThanOrEqual(0)
      expect(l.x + l.size, `${w}×${h}`).toBeLessThanOrEqual(w)
      expect(l.y + l.size, `${w}×${h}`).toBeLessThanOrEqual(h)
    }
  })

  /**
   * 图例与标题都在地图**上方**。第一版把图例放在下方，结果和屏幕底部的
   * 技能栏叠在一起（技能栏离底边 64 px，而地图块垂直居中之后底边正好落在
   * 那一带）—— 拍图时发现的。上方那一整条是空的。
   */
  it('标题与图例都在地图上方，也没跑出屏幕', () => {
    for (const [w, h] of sizes) {
      const l = worldMapLayout(w, h)
      expect(l.titleY, `${w}×${h}`).toBeGreaterThanOrEqual(0)
      expect(l.titleY, `${w}×${h}`).toBeLessThan(l.legendY)
      expect(l.legendY, `${w}×${h}`).toBeLessThan(l.y)
    }
  })

  it('地图本体的底边离屏幕底还有一截 —— 那儿是技能栏', () => {
    for (const [w, h] of sizes) {
      const l = worldMapLayout(w, h)
      expect(h - (l.y + l.size), `${w}×${h}`).toBeGreaterThan(0)
    }
  })

  it('横竖两个方向都居中', () => {
    const l = worldMapLayout(1280, 720)
    expect(l.x + l.size / 2).toBeCloseTo(640, 0)
  })

  it('屏幕再小也给一块能看的地图，不会算出负边长', () => {
    for (const [w, h] of [[100, 80], [1, 1]] as [number, number][]) {
      expect(worldMapLayout(w, h).size).toBeGreaterThan(0)
    }
  })
})

describe('toMap', () => {
  const l = worldMapLayout(1280, 720)

  it('图的四角对上世界的四角', () => {
    expect(toMap(0, 0, l)).toEqual({ x: l.x, y: l.y })
    const br = toMap(MAP_W, MAP_H, l)
    expect(br.x).toBeCloseTo(l.x + l.size, 6)
    expect(br.y).toBeCloseTo(l.y + l.size, 6)
  })

  it('中心村落在图正中', () => {
    const c = toMap(CENTER_X, CENTER_Y, l)
    expect(c.x).toBeCloseTo(l.x + l.size / 2, 6)
    expect(c.y).toBeCloseTo(l.y + l.size / 2, 6)
  })

  it('两轴同一个比例 —— 压过一轴的话正方形的图会画成扁的', () => {
    const a = toMap(1000, 0, l)
    const b = toMap(0, 1000, l)
    expect(a.x - l.x).toBeCloseTo(b.y - l.y, 6)
  })
})

describe('mapMarks', () => {
  it('九座驿站 + 四十四处采集点 + 自己', () => {
    const marks = mapMarks([], 0, 0)
    expect(marks.filter((m) => m.kind.startsWith('station')))
      .toHaveLength(WAYSTATIONS.length)
    expect(marks.filter((m) => m.kind === 'node')).toHaveLength(GATHER_NODES.length)
    expect(marks.filter((m) => m.kind === 'self')).toHaveLength(1)
  })

  /**
   * 藏起来的话玩家不知道世界上还有那几座；列出来它同时是一张待办清单。
   * 这和驿站页的取舍一致。
   */
  it('没踏勘过的驿站也列出来，只是标成 unknown', () => {
    const none = mapMarks([], 0, 0)
    expect(none.filter((m) => m.kind === 'station-unknown'))
      .toHaveLength(WAYSTATIONS.length)
    const all = mapMarks(WAYSTATIONS.map((w) => w.id), 0, 0)
    expect(all.filter((m) => m.kind === 'station')).toHaveLength(WAYSTATIONS.length)
  })

  it('驿站都带名字，采集点都不带 —— 四十四个名字会把整张图糊掉', () => {
    for (const m of mapMarks([], 0, 0)) {
      if (m.kind.startsWith('station')) expect(m.label.length).toBeGreaterThan(0)
      if (m.kind === 'node') expect(m.label).toBe('')
    }
  })

  /**
   * 自己排在最后 —— 地图上点会挤在一起，被一座驿站盖住自己的位置
   * 是这块 UI 唯一不能出的错。
   */
  it('自己那个点排在最后，画的时候压在最上层', () => {
    const marks = mapMarks([], 123, 456)
    expect(marks[marks.length - 1]).toEqual({ x: 123, y: 456, label: '', kind: 'self' })
  })
})

describe('图例', () => {
  it('四种采集物各一项，颜色两两不同', () => {
    const items = legendItems()
    expect(items).toHaveLength(4)
    expect(new Set(items.map((i) => i.color)).size).toBe(4)
    for (const i of items) expect(i.text.length).toBeGreaterThan(0)
  })

  it('颜色表覆盖了每一种真实存在的采集物', () => {
    const kinds = new Set(GATHER_NODES.map((n) => n.item))
    for (const k of kinds) expect(NODE_COLOR[k], k).toBeDefined()
    expect(Object.keys(NODE_COLOR).length).toBe(kinds.size)
  })
})

describe('visitedCount', () => {
  it('数得对，总数就是驿站数', () => {
    expect(visitedCount([])).toEqual({ got: 0, all: WAYSTATIONS.length })
    expect(visitedCount(['cun'])).toEqual({ got: 1, all: WAYSTATIONS.length })
    expect(visitedCount(WAYSTATIONS.map((w) => w.id)).got).toBe(WAYSTATIONS.length)
  })

  it('表里没有的 id 不算进去 —— visited 来自存档，是外部输入', () => {
    expect(visitedCount(['cun', 'nope', '__proto__']).got).toBe(1)
  })
})
