import { describe, expect, it } from 'vitest'
import { waystationRouteLine } from '../client/ui/routeLine'
import { WAYSTATIONS } from '../shared/waystation'

describe('waystationRouteLine — 驿站路线折线', () => {
  it('按访问顺序连成折线，端点取驿站坐标', () => {
    const line = waystationRouteLine(['cun', 'xigu1', 'guji1'])
    expect(line).toHaveLength(2)
    const cun = WAYSTATIONS.find((w) => w.id === 'cun')!
    const xigu1 = WAYSTATIONS.find((w) => w.id === 'xigu1')!
    const guji1 = WAYSTATIONS.find((w) => w.id === 'guji1')!
    expect(line[0]).toEqual({ x1: cun.x, y1: cun.y, x2: xigu1.x, y2: xigu1.y })
    expect(line[1]).toEqual({ x1: xigu1.x, y1: xigu1.y, x2: guji1.x, y2: guji1.y })
  })

  it('未知 id 跳过，不足两座返回空', () => {
    expect(waystationRouteLine(['cun'])).toEqual([])
    expect(waystationRouteLine(['cun', 'ghost', 'xigu1'])).toHaveLength(1)
  })

  it('重复 id 按出现顺序保留（路线就是走的顺序）', () => {
    expect(waystationRouteLine(['cun', 'cun'])).toHaveLength(1)
  })

  it('非数组返回空', () => {
    expect(waystationRouteLine(null as unknown as string[])).toEqual([])
  })
})
