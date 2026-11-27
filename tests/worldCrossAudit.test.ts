/**
 * 九域跨表体检（shared/world/worldCrossAudit.ts）的行为测试。
 *
 * 把九域层的七个既有审计逐条带前缀汇总成一份报告；worldAudit() 那六项
 * 旧子系统的形状不动。全部现算、纯读取、不进协议。
 */
import { describe, expect, it } from 'vitest'
import {
  CROSS_KEYS, worldCrossAudit,
} from '../shared/world/worldCrossAudit'

describe('worldCrossAudit —— 九域跨表体检核心', () => {
  it('真世界七项全绿、问题零条，报告可复现且确定', () => {
    const r = worldCrossAudit()
    expect(r.ok).toBe(true)
    expect(r.problems).toEqual([])
    expect(r.checked).toBeGreaterThan(0)
    expect(r.deterministic).toBe(true)
    expect(CROSS_KEYS).toHaveLength(7)
    for (const key of CROSS_KEYS) {
      expect(r.parts[key].ok).toBe(true)
      expect(r.parts[key].checked).toBeGreaterThan(0)
    }
    expect(r).toEqual(worldCrossAudit())
  })
})
