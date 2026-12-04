import { describe, expect, it } from 'vitest'
import { pathKeepsEndpoints, pathKeepsGoal, waypointIndices } from '../shared/pathPullAudit'
import type { Waypoint } from '../shared/types'

const P = (x: number, y: number): Waypoint => ({ x, y })

describe('pathPullAudit 变异硬化：非数组输入的守卫', () => {
  it('waypointIndices 对任一侧非数组返回 null，不抛错', () => {
    expect(waypointIndices(null, [P(1, 1)])).toBeNull()
    expect(waypointIndices([P(1, 1)], null)).toBeNull()
  })

  it('pathKeepsEndpoints 对任一侧非数组返回 false，不抛错', () => {
    expect(pathKeepsEndpoints(null, [P(1, 1)])).toBe(false)
    expect(pathKeepsEndpoints([P(1, 1)], null)).toBe(false)
  })

  it('pathKeepsGoal 对非数组或空序列返回 false', () => {
    expect(pathKeepsGoal(null, [P(1, 1)])).toBe(false)
    expect(pathKeepsGoal([P(1, 1)], [])).toBe(false)
    expect(pathKeepsGoal([], [P(1, 1)])).toBe(false)
  })
})
