import { describe, it, expect } from 'vitest'
import { compassRose } from '../shared/travel'

describe('罗盘方位表 compassRose', () => {
  it('返回八方位，每项是角度/标签/短弧', () => {
    const rose = compassRose()
    expect(rose).toHaveLength(8)
    for (const d of rose) {
      expect(typeof d.label).toBe('string')
      expect(typeof d.angle).toBe('number')
      expect(Number.isFinite(d.angle)).toBe(true)
      expect(Number.isFinite(d.dx)).toBe(true)
      expect(Number.isFinite(d.dy)).toBe(true)
    }
  })

  it('按角度从正东开始逆时针一圈（0..315 度）', () => {
    const rose = compassRose()
    expect(rose[0].angle).toBe(0)
    expect(rose[1].angle).toBe(45)
    expect(rose[7].angle).toBe(315)
  })

  it('标签顺序与 bearingLabel 的 DIRS 一致', () => {
    expect(compassRose().map((d) => d.label)).toEqual(
      ['正东', '东南', '正南', '西南', '正西', '西北', '正北', '东北'],
    )
  })

  it('dx/dy 是单位方向向量（模长约 1，y 向下为南）', () => {
    for (const d of compassRose()) {
      expect(Math.hypot(d.dx, d.dy)).toBeCloseTo(1, 6)
    }
    // 正北（第 7 项）dy 为负
    expect(compassRose()[6].dy).toBeLessThan(0)
  })

  it('确定性：两次调用逐字相等', () => {
    expect(compassRose()).toEqual(compassRose())
  })
})
