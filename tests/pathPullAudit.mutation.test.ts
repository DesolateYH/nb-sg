import { describe, expect, it } from 'vitest'
import { auditPathPull, pathKeepsEndpoints, pathKeepsGoal, pathPullTrace, waypointIndices } from '../shared/pathPullAudit'
import { BAJUN_EAST } from '../shared/map'
import type { Waypoint } from '../shared/types'

const P = (x: number, y: number): Waypoint => ({ x, y })
const A = P(0, 0)
const B = P(10, 0)
const C = P(20, 0)

describe('pathPullAudit 变异硬化：三条判据的合取、压缩率分母与缺图守卫', () => {
  it('子序列不成立（中间点凭空出现）时整体不 ok，即使首尾与去重都成立', () => {
    expect(auditPathPull([A, B, C], [A, P(5, 5), C]).ok).toBe(false)
  })

  it('首尾不保留时整体不 ok，即使子序列与去重都成立', () => {
    expect(auditPathPull([A, B, C], [A, B]).ok).toBe(false)
  })

  it('相邻重复点时整体不 ok，即使子序列与首尾都成立', () => {
    expect(auditPathPull([A, B, B, C], [A, B, B, C]).ok).toBe(false)
  })

  it('任一点非有限时 finite 为假，整体不 ok', () => {
    const bad = P(Number.NaN, 0)
    expect(auditPathPull([A, bad, C], [A, C]).finite).toBe(false)
    expect(auditPathPull([A, bad, C], [A, C]).ok).toBe(false)
  })

  it('pulled 中有非有限点时 finite 为假', () => {
    expect(auditPathPull([A, B, C], [A, P(Number.NaN, 0), C]).finite).toBe(false)
  })

  it('单点路径的压缩率为 0（不除以 0）', () => {
    expect(auditPathPull([A], [A]).compression).toBe(0)
  })

  it('缺地图或起点非有限时直接返回 null，不去跑寻路', () => {
    expect(pathPullTrace(null, 0, 0, 1, 1)).toBeNull()
    expect(pathPullTrace(BAJUN_EAST, Number.NaN, 0, 1, 1)).toBeNull()
  })

  it('起点与终点落在同一格时没有平滑过程可审', () => {
    const sx = BAJUN_EAST.spawnX
    const sy = BAJUN_EAST.spawnY
    expect(pathPullTrace(BAJUN_EAST, sx, sy, sx + 1, sy + 1)).toBeNull()
  })

  it('视线直连（只吐一个落点）的路径不进入平滑审计', () => {
    const sx = BAJUN_EAST.spawnX
    const sy = BAJUN_EAST.spawnY
    expect(pathPullTrace(BAJUN_EAST, sx, sy, sx + 96, sy)).toBeNull()
  })

  it('路径端点与 waypointIndices/pathKeepsGoal 的既有口径保持一致', () => {
    expect(waypointIndices([A, B, C], [A, C])).toEqual([0, 2])
    expect(pathKeepsGoal([A, B, C], [A, C])).toBe(true)
    expect(pathKeepsEndpoints([A, B, C], [A, C])).toBe(true)
  })
})
