import { describe, it, expect, vi, afterEach } from 'vitest'
import { iconRow } from '../client/render/statusIcons'

/**
 * 性能：drawStatusIcons 对同屏每个实体每帧都调 iconRow。绝大多数实体没有状态，
 * 旧实现仍在空数组上 filter + sort + slice + map，四趟全是无用功。
 * 用 spy 数 Array.prototype.filter 的调用次数，不测墙上时间。
 */
afterEach(() => vi.restoreAllMocks())

describe('iconRow 空列表早退', () => {
  it('没有状态时一次 filter 都不做，且结果是空数组', () => {
    const spy = vi.spyOn(Array.prototype, 'filter')
    const out = iconRow([])
    expect(spy).not.toHaveBeenCalled()
    expect(out).toEqual([])
  })

  it('非数组输入也走同一条早退，不抛错', () => {
    const out = iconRow(null as unknown as [])
    expect(out).toEqual([])
  })

  it('有状态时仍产出按有害优先排序的图标（早退不能吃掉正常路径）', () => {
    const out = iconRow([
      { id: 'zaisheng', remain: 5, mag: 0, stacks: 1 },
      { id: 'zhongdu', remain: 1.2, mag: 3, stacks: 1 },
    ])
    expect(out).toHaveLength(2)
    expect(out[0]!.glyph).toBe('毒')
    expect(out[1]!.glyph).toBe('生')
  })
})
