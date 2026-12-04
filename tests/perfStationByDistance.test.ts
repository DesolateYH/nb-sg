import { describe, it, expect, vi, afterEach } from 'vitest'
import { WAYSTATIONS } from '../shared/waystation'
import { distFromVillage } from '../shared/waystation'
import { stationsByVillageDistance } from '../client/ui/travelFoot'

afterEach(() => vi.restoreAllMocks())

describe('stationsByVillageDistance', () => {
  it('与「按离中心村距离升序」的原写法逐项一致', () => {
    const want = [...WAYSTATIONS].sort((a, b) => distFromVillage(a) - distFromVillage(b)).map((w) => w.id)
    expect(stationsByVillageDistance().map((w) => w.id)).toEqual(want)
  })

  it('静态排序只做一次：第二次调用不再对驿站表排序', () => {
    stationsByVillageDistance()
    const sort = vi.spyOn(Array.prototype, 'sort')
    stationsByVillageDistance()
    expect(sort).not.toHaveBeenCalled()
  })
})
