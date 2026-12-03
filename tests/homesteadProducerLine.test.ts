import { describe, expect, it } from 'vitest'
import { producerLine } from '../shared/homestead/producerLine'
import type { PlacedBuilding } from '../shared/homestead/types'

const farm: PlacedBuilding = { id: 'liangtian', gx: 0, gy: 0, level: 1 }

describe('homesteadProducerLine 产出说明', () => {
  it('产出建筑写出周期秒数、产量与物品名（千分比 1000 为无加成）', () => {
    expect(producerLine(farm, 1000, 1000)).toMatch(/^良田每 \d+ 秒出 \d+ 份竹笋$/)
  })

  it('加成提高后产量跟着涨：+500‰ 多 5 份（每 100‰ 多 1 份）', () => {
    // 基础 2 份，+500‰ 应得 2 + floor(500/100) = 7 份
    expect(producerLine(farm, 1500, 1000)).toMatch(/出 7 份竹笋$/)
  })

  it('非产出建筑、空建筑给空串', () => {
    expect(producerLine({ id: 'zhuzhai', gx: 0, gy: 0, level: 1 }, 1000, 1000)).toBe('')
    expect(producerLine(null, 1000, 1000)).toBe('')
    expect(producerLine(undefined, 1000, 1000)).toBe('')
  })

  it('加成千分比非法时产量为 0，整句不显示', () => {
    expect(producerLine(farm, Number.NaN, 1000)).toBe('')
  })

  it('同一块田两次调用结果一致（纯函数）', () => {
    expect(producerLine(farm, 1100, 1050)).toBe(producerLine(farm, 1100, 1050))
  })
})
