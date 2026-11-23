import { describe, it, expect, vi, afterEach } from 'vitest'
import { buffTimerRows } from '../client/ui/buffTimers'

/**
 * 性能：buffTimerRows 每帧被 HUD 调用，绝大多数时刻角色没有状态，
 * 旧实现仍建 rows、排序、切片。空表早退省掉这一串无用功。
 */
afterEach(() => vi.restoreAllMocks())

describe('buffTimerRows 空表早退', () => {
  it('没有状态时一次 sort 都不做', () => {
    const spy = vi.spyOn(Array.prototype, 'sort')
    expect(buffTimerRows([])).toEqual([])
    expect(spy).not.toHaveBeenCalled()
  })

  it('非数组输入也返回空表', () => {
    expect(buffTimerRows(null)).toEqual([])
  })

  it('有状态仍按剩余时间升序，坏读数排末尾', () => {
    const rows = buffTimerRows([
      { id: 'zaisheng', remain: 9, mag: 0, stacks: 1 },
      { id: 'zhongdu', remain: 1.2, mag: 3, stacks: 1 },
    ])
    expect(rows).toHaveLength(2)
    expect(rows[0]!.id).toBe('zhongdu')
    expect(rows[1]!.id).toBe('zaisheng')
  })
})
