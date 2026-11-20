import { describe, it, expect } from 'vitest'
import { bearingLabel } from '../shared/travel'

describe('方位文案 bearingLabel', () => {
  it('八个正方向（世界 y 向下为南）', () => {
    const O = { x: 0, y: 0 }
    expect(bearingLabel(O.x, O.y, 100, 0)).toBe('正东')
    expect(bearingLabel(O.x, O.y, 100, 100)).toBe('东南')
    expect(bearingLabel(O.x, O.y, 0, 100)).toBe('正南')
    expect(bearingLabel(O.x, O.y, -100, 100)).toBe('西南')
    expect(bearingLabel(O.x, O.y, -100, 0)).toBe('正西')
    expect(bearingLabel(O.x, O.y, -100, -100)).toBe('西北')
    expect(bearingLabel(O.x, O.y, 0, -100)).toBe('正北')
    expect(bearingLabel(O.x, O.y, 100, -100)).toBe('东北')
  })

  it('原地（位移为 0）返回空串', () => {
    expect(bearingLabel(5, 5, 5, 5)).toBe('')
  })

  it('任意非有限坐标返回空串，不抛错也不产 NaN 方位', () => {
    expect(bearingLabel(NaN, 0, 1, 1)).toBe('')
    expect(bearingLabel(0, 0, Infinity, 1)).toBe('')
    expect(bearingLabel(0, 0, 1, -Infinity)).toBe('')
    expect(bearingLabel(0, 0, '1' as unknown as number, 1)).toBe('')
  })

  it('斜向落在扇区边界时结果确定（45° 整数化，与 village 同口径）', () => {
    // 与 shared/domain/targetSpots.ts 的 bearingFromVillage 完全同口径：
    // i = round(atan2(dy, dx) / (PI/4))，八方位下标顺序一致
    const dx = 1, dy = -1
    const i = Math.round(Math.atan2(dy, dx) / (Math.PI / 4))
    expect(bearingLabel(0, 0, dx, dy)).toBe(
      ['正东', '东南', '正南', '西南', '正西', '西北', '正北', '东北'][((i % 8) + 8) % 8],
    )
  })
})
