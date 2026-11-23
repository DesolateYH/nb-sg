import { describe, it, expect } from 'vitest'
import { tickStatuses, type StatusInstance } from '../shared/status'

describe('tickStatuses 空列表复用结果', () => {
  it('没有状态时两次调用返回同一个冻结空数组', () => {
    const a = tickStatuses([], 0.05)
    const b = tickStatuses([], 0.05)
    expect(a).toBe(b)
    expect(a).toEqual([])
  })

  it('非数组输入也走同一条共享空结果', () => {
    expect(tickStatuses(null as never, 0.05)).toBe(tickStatuses([], 0.05))
  })

  it('有状态仍逐跳产出，且原数组被就地清理', () => {
    const list = [
      { id: 'zhongdu', mag: 3, remain: 5, stacks: 1, acc: 2.99 },
    ] as unknown as StatusInstance[]
    const ticks = tickStatuses(list, 0.05)
    expect(ticks).toHaveLength(1)
    expect(list).toHaveLength(1)
    expect(list[0]!.remain).toBeCloseTo(4.95, 5)
  })
})
