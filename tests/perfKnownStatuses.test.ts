import { describe, it, expect, vi, afterEach } from 'vitest'
import { knownStatuses } from '../shared/status'

afterEach(() => vi.restoreAllMocks())

describe('knownStatuses 用 for 代替 filter', () => {
  it('不再触发 Array.prototype.filter，结果顺序与内容不变', () => {
    const list = [
      { id: 'zhongdu', mag: 3 },
      { id: 'unknown', mag: 1 },
      null,
      { id: 'hunmi', mag: 0 },
    ] as never
    const spy = vi.spyOn(Array.prototype, 'filter')
    const out = knownStatuses(list)
    expect(spy).not.toHaveBeenCalled()
    expect(out.map((s) => s.id)).toEqual(['zhongdu', 'hunmi'])
  })

  it('非数组输入仍返回空数组', () => {
    expect(knownStatuses(null as never)).toEqual([])
  })
})
