import { describe, expect, it } from 'vitest'
import { worldMapGridLabels, worldMapGridLines } from '../client/ui/worldMapGrid'
import { worldMapLayout } from '../client/ui/worldMap'

describe('worldMapGridLines — 世界地图上的方格线（内部分隔线）', () => {
  const l = worldMapLayout(1280, 720)

  it('8×8 格有 7 条内部竖线、7 条内部横线，四边不画', () => {
    const g = worldMapGridLines(l)
    expect(g.xs).toHaveLength(7)
    expect(g.ys).toHaveLength(7)
  })

  it('线的位置按 1200 步一格投影到地图框内，且逐条递增', () => {
    const g = worldMapGridLines(l)
    // 第一条竖线在 1/8 处，最后一条在 7/8 处
    expect(g.xs[0]).toBeCloseTo(l.x + l.size / 8)
    expect(g.xs[6]).toBeCloseTo(l.x + (l.size * 7) / 8)
    expect(g.ys[0]).toBeCloseTo(l.y + l.size / 8)
    for (let i = 1; i < 7; i++) {
      expect(g.xs[i]).toBeGreaterThan(g.xs[i - 1])
      expect(g.ys[i]).toBeGreaterThan(g.ys[i - 1])
    }
  })
})

describe('worldMapGridLabels — 每格编号的标注点（取格中心）', () => {
  const l = worldMapLayout(1280, 720)

  it('共 64 格，每格一个编号', () => {
    const labels = worldMapGridLabels(l)
    expect(labels).toHaveLength(64)
    expect(new Set(labels.map((x) => x.ref)).size).toBe(64)
  })

  it('标注点落在格中心：A1 在左上格正中', () => {
    const a1 = worldMapGridLabels(l).find((x) => x.ref === 'A1')
    expect(a1).toBeDefined()
    expect(a1!.x).toBeCloseTo(l.x + l.size / 16)
    expect(a1!.y).toBeCloseTo(l.y + l.size / 16)
  })
})
