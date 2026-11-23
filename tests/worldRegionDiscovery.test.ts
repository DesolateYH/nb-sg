import { describe, it, expect } from 'vitest'
import { regionDiscovery } from '../shared/world/explore'
import { WAYSTATIONS } from '../shared/waystation'

describe('regionDiscovery 各带是否已发现', () => {
  it('四带都有布尔值，开局只有中心村所在带为 true', () => {
    const d = regionDiscovery(['cun'])
    expect(Object.keys(d).sort()).toEqual(['bamboo', 'creek', 'ruins', 'scree'])
    expect(d.bamboo).toBe(true)
    expect(d.creek).toBe(false)
    expect(d.ruins).toBe(false)
    expect(d.scree).toBe(false)
  })

  it('踏勘过溪谷和古迹的驿站后，对应带为 true', () => {
    const d = regionDiscovery(['cun', 'xigu1', 'guji1'])
    expect(d.bamboo).toBe(true)
    expect(d.creek).toBe(true)
    expect(d.ruins).toBe(true)
    expect(d.scree).toBe(false)
  })

  it('踏勘全部驿站后前三带 true；乱石岗无驿站，恒 false（符合既有布局）', () => {
    const d = regionDiscovery(WAYSTATIONS.map((w) => w.id))
    expect(d.bamboo).toBe(true)
    expect(d.creek).toBe(true)
    expect(d.ruins).toBe(true)
    // 九座驿站全在竹林/溪谷/古迹，第四带没有驿站可踏勘
    expect(d.scree).toBe(false)
  })

  it('未知 id / 重复 / 损坏存档不误判，非数组按空处理', () => {
    const d = regionDiscovery(['nope', 'toString', 'cun', 'cun'])
    expect(d.bamboo).toBe(true)
    expect(d.creek).toBe(false)
    const empty = regionDiscovery(null as never)
    expect(Object.values(empty).every((v) => v === false)).toBe(true)
  })
})
