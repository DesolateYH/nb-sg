import { describe, it, expect } from 'vitest'
import { REGIONS, regionAt, regionOf, type RegionId } from '../shared/world/regions'
import { CENTER_X, CENTER_Y, MAP_W, MAP_H } from '../shared/constants'

describe('分区表 REGIONS', () => {
  it('恰有四带，按由内到外排列，id 唯一', () => {
    expect(REGIONS.map((r) => r.id)).toEqual(['bamboo', 'creek', 'ruins', 'scree'])
    expect(new Set(REGIONS.map((r) => r.id)).size).toBe(4)
  })

  it('每带都有非空的名字与风物描述', () => {
    for (const r of REGIONS) {
      expect(typeof r.name).toBe('string')
      expect(r.name.length).toBeGreaterThan(0)
      expect(typeof r.blurb).toBe('string')
      expect(r.blurb.length).toBeGreaterThan(0)
    }
  })
})

describe('regionOf 查表', () => {
  it('真 id 查得到对应带', () => {
    expect(regionOf('bamboo')?.id).toBe('bamboo')
    expect(regionOf('scree')?.id).toBe('scree')
  })

  it('未知 id / 原型链键 / 非字符串一律返回 null，不抛错', () => {
    expect(regionOf('nope')).toBeNull()
    expect(regionOf('toString')).toBeNull()
    expect(regionOf('')).toBeNull()
    expect(regionOf(42 as unknown as string)).toBeNull()
    expect(regionOf(null as unknown as string)).toBeNull()
  })
})

describe('regionAt 由坐标求带', () => {
  it('中心村在竹林，图角在乱石岗', () => {
    expect(regionAt(CENTER_X, CENTER_Y)?.id).toBe('bamboo')
    expect(regionAt(CENTER_X + 4790, CENTER_Y + 4790)?.id).toBe('scree')
  })

  it('沿正东一行往外走经过四带且顺序正确', () => {
    const seen: RegionId[] = []
    for (let d = 0; d < 4790; d += 8) {
      const id = regionAt(CENTER_X + d, CENTER_Y)?.id
      if (id && seen[seen.length - 1] !== id) seen.push(id)
    }
    expect(seen).toEqual(['bamboo', 'creek', 'ruins', 'scree'])
  })

  it('返回的带对象与 regionOf 查表一致（同源，不另造表）', () => {
    const r = regionAt(CENTER_X, CENTER_Y)
    expect(r).toBe(regionOf('bamboo'))
  })

  it('非有限与图外坐标返回 null，不产出一个假带', () => {
    expect(regionAt(NaN, CENTER_Y)).toBeNull()
    expect(regionAt(Infinity, CENTER_Y)).toBeNull()
    expect(regionAt(CENTER_X, NaN)).toBeNull()
    expect(regionAt(-1, CENTER_Y)).toBeNull()
    expect(regionAt(MAP_W + 1, CENTER_Y)).toBeNull()
    expect(regionAt(CENTER_Y, MAP_H + 1)).toBeNull()
  })
})
