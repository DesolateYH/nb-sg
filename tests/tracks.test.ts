import { describe, it, expect } from 'vitest'
import { strengthAt } from '../client/render/tracks'
import { ringAt } from '../shared/map'
import { CENTER_X, CENTER_Y } from '../shared/constants'

/**
 * 沿正东方向（dy=0）取四个半径，落在四个环各自的安全区间中点——
 * 边界振幅上限 16%，这四个半径与相邻边界都留了远超 16% 的余量，
 * 所以不受方位角具体取值影响，稳定落在各自的环里。
 */
const BAMBOO = { x: CENTER_X + 1000, y: CENTER_Y }
const CREEK = { x: CENTER_X + 2000, y: CENTER_Y }
const RUINS = { x: CENTER_X + 3200, y: CENTER_Y }
const SCREE = { x: CENTER_X + 4600, y: CENTER_Y }

describe('strengthAt —— 脚印深浅按地带软硬走', () => {
  it('四个采样点确实落在各自预期的地带里（钉住测试自身的前提）', () => {
    expect(ringAt(BAMBOO.x, BAMBOO.y)).toBe('bamboo')
    expect(ringAt(CREEK.x, CREEK.y)).toBe('creek')
    expect(ringAt(RUINS.x, RUINS.y)).toBe('ruins')
    expect(ringAt(SCREE.x, SCREE.y)).toBe('scree')
  })

  it('越往外地面越硬，脚印越浅：竹林 > 溪谷 > 古迹 > 乱石岗', () => {
    const bamboo = strengthAt(BAMBOO.x, BAMBOO.y)
    const creek = strengthAt(CREEK.x, CREEK.y)
    const ruins = strengthAt(RUINS.x, RUINS.y)
    const scree = strengthAt(SCREE.x, SCREE.y)
    expect(bamboo).toBeGreaterThan(creek)
    expect(creek).toBeGreaterThan(ruins)
    expect(ruins).toBeGreaterThan(scree)
  })

  it('取值范围在 (0, 1] 之内——0 会让脚印完全不可见，失去了「留痕」这件事的意义', () => {
    for (const p of [BAMBOO, CREEK, RUINS, SCREE]) {
      const s = strengthAt(p.x, p.y)
      expect(s).toBeGreaterThan(0)
      expect(s).toBeLessThanOrEqual(1)
    }
  })
})
