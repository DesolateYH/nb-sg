import { describe, it, expect } from 'vitest'
import {
  waypointIndices, isSubsequencePath, pathKeepsEndpoints, pathNoDuplicates, auditPathPull,
  pathPointsFinite, defaultPathPullTrace, pathPullTrace, pathKeepsGoal,
  pathPullReportLines, pathPullSummaryText, auditPathPullSuite,
} from '../shared/pathPullAudit'
import type { Waypoint } from '../shared/types'

const w = (x: number, y: number): Waypoint => ({ x, y })
const PTS = [w(0, 0), w(10, 0), w(20, 0), w(30, 0)]

describe('pathPullAudit 单条不变量', () => {
  it('子序列下标严格递增，乱序/造点被拒', () => {
    expect(waypointIndices(PTS, [w(0, 0), w(20, 0), w(30, 0)])).toEqual([0, 2, 3])
    expect(isSubsequencePath(PTS, [w(20, 0), w(10, 0)])).toBe(false)
    expect(isSubsequencePath(PTS, [w(0, 0), w(99, 99)])).toBe(false)
    expect(isSubsequencePath(PTS, [w(0, 0), w(0, 0)])).toBe(false)
  })

  it('首尾必须保留，空序列互相对应', () => {
    expect(pathKeepsEndpoints(PTS, [w(0, 0), w(30, 0)])).toBe(true)
    expect(pathKeepsEndpoints(PTS, [w(10, 0), w(30, 0)])).toBe(false)
    expect(pathKeepsEndpoints([], [])).toBe(true)
    expect(pathKeepsEndpoints(PTS, [])).toBe(false)
  })

  it('相邻重复点被拒，坏输入不抛错', () => {
    expect(pathNoDuplicates([w(0, 0), w(10, 0)])).toBe(true)
    expect(pathNoDuplicates([w(0, 0), w(0, 0)])).toBe(false)
    expect(pathNoDuplicates(null as never)).toBe(false)
    expect(auditPathPull(null, null).ok).toBe(false)
  })

  it('一份审计同时给出三条判据与压缩率', () => {
    const a = auditPathPull(PTS, [w(0, 0), w(30, 0)])
    expect(a).toEqual({
      subsequence: true, endpoints: true, noDuplicates: true, finite: true,
      kept: 2, dropped: 2, compression: 2 / 3, ok: true,
    })
  })
})

describe('pathPullAudit 非有限坐标守门', () => {
  it('非有限点不能靠「不相等」蒙混成没有重复点', () => {
    expect(pathNoDuplicates([w(NaN, 0), w(NaN, 0)])).toBe(false)
    expect(pathNoDuplicates([w(0, 0), w(Infinity, 0)])).toBe(false)
    expect(pathNoDuplicates([w(0, 0), w(10, 0)])).toBe(true)
  })

  it('有限判据单独可读，审计里作为一条独立旗标', () => {
    expect(pathPointsFinite(PTS)).toBe(true)
    expect(pathPointsFinite([w(0, 0), w(NaN, 1)])).toBe(false)
    expect(pathPointsFinite(null as never)).toBe(false)
    const a = auditPathPull([w(NaN, 0), w(10, 0)], [w(NaN, 0), w(10, 0)])
    expect(a.finite).toBe(false)
    expect(a.ok).toBe(false)
  })
})

describe('pathPullAudit 接入真实 pathTo', () => {
  it('真实多格路线的平滑输出是 A* 序列的子序列，首尾保留且有压缩', () => {
    for (const to of [[200, 200], [9400, 9400], [4800, 200], [7000, 1200]]) {
      const t = defaultPathPullTrace(4800, 4800, to[0], to[1])!
      expect(t).not.toBeNull()
      expect(t.pts.length).toBeGreaterThan(1)
      expect(t.pulled.length).toBeGreaterThan(1)
      expect(t.pulled.length).toBeLessThanOrEqual(t.pts.length)
      // stringPull 从真实起点而不是首格心出发，会跳过前面几个格心：
      // 真实路径只保证「末点 = goal」+ 子序列 + 无重复，不保证 pulled[0]===pts[0]
      const a = auditPathPull(t.pts, t.pulled)
      expect(a.subsequence).toBe(true)
      expect(a.noDuplicates).toBe(true)
      expect(a.finite).toBe(true)
      expect(pathKeepsGoal(t.pts, t.pulled)).toBe(true)
      expect(a.compression).toBeGreaterThan(0)
      expect(defaultPathPullTrace(4800, 4800, to[0], to[1])).toEqual(t)
    }
  })

  it('短路与坏输入不冒充平滑结果', () => {
    expect(pathPullTrace(null, 4800, 4800, 200, 200)).toBeNull()
    expect(pathPullTrace(undefined, 0, 0, 1, 1)).toBeNull()
    expect(defaultPathPullTrace(NaN, 4800, 200, 200)).toBeNull()
    expect(defaultPathPullTrace(4800, 4800, Infinity, 200)).toBeNull()
  })
})

describe('pathPullAudit 呈现文案', () => {
  it('审计行报出保留点数与压缩率，三条判据逐行可读', () => {
    const a = auditPathPull(PTS, [w(0, 0), w(30, 0)])
    const lines = pathPullReportLines(a)
    expect(lines).toHaveLength(4)
    expect(lines[0]).toContain(`${a.kept}/${PTS.length}`)
    expect(lines[0]).toContain(`${Math.round(a.compression * 100)}%`)
    expect(lines.slice(1)).toEqual(['子序列：正常', '首尾：保留', '相邻点：不重复'])
    expect(pathPullSummaryText(a)).toContain(`${a.kept}/${PTS.length}`)
    expect(pathPullReportLines(a)).toEqual(lines)
  })

  it('坏审计对象不抛错，不产出 NaN/undefined 文案', () => {
    expect(pathPullReportLines(null as never).length).toBeGreaterThan(0)
    expect(pathPullSummaryText(undefined as never)).not.toMatch(/undefined|NaN/)
    const bad = auditPathPull(null, null)
    expect(pathPullSummaryText(bad)).toContain('异常')
  })
})

describe('auditPathPullSuite 批量路线审计', () => {
  it('多条真实路线全部守住子序列/末点/无重复/有限，报告平均压缩率', () => {
    const routes = [[200, 200], [9400, 9400], [4800, 200], [7000, 1200]]
      .map(([x, y]) => ({ fromX: 4800, fromY: 4800, toX: x, toY: y }))
    const a = auditPathPullSuite(routes)
    expect(a.routes).toBe(4)
    expect(a.traced).toBe(4)
    expect(a.allSubsequence).toBe(true)
    expect(a.allGoal).toBe(true)
    expect(a.allNoDuplicates).toBe(true)
    expect(a.allFinite).toBe(true)
    expect(a.avgCompression).toBeGreaterThan(0)
    expect(a.avgCompression).toBeLessThanOrEqual(1)
    expect(a.ok).toBe(true)
  })

  it('坏路线被跳过，审计确定且坏输入不抛错', () => {
    const good = { fromX: 4800, fromY: 4800, toX: 200, toY: 200 }
    const bad = { fromX: NaN, fromY: 4800, toX: 200, toY: 200 }
    const a = auditPathPullSuite([good, bad, null as never])
    expect(a.routes).toBe(3)
    expect(a.traced).toBe(1)
    expect(a.ok).toBe(true)
    expect(auditPathPullSuite([good])).toEqual(auditPathPullSuite([good]))
    expect(auditPathPullSuite(null as never).ok).toBe(true)
  })
})
