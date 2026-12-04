import { describe, it, expect, vi } from 'vitest'

// 驿站串联路线只取决于分区 id（驿站坐标是静态表），第二次不该再对全部驿站逐个判带。
vi.mock('../shared/map', async (importOriginal) => {
  const m = await importOriginal<typeof import('../shared/map')>()
  return { ...m, ringAt: vi.fn(m.ringAt) }
})

import { ringAt } from '../shared/map'
import { regionStationRoute } from '../shared/world/regionStationRoute'

describe('regionStationRoute 静态结果只算一次', () => {
  it('同一分区第二次调用不再对驿站逐个判带', () => {
    regionStationRoute('creek')
    vi.mocked(ringAt).mockClear()
    regionStationRoute('creek')
    expect(vi.mocked(ringAt).mock.calls.length).toBe(0)
  })

  it('每次返回的是新对象：调用方改了 order 不影响下一次结果', () => {
    const a = regionStationRoute('creek')!
    const before = [...a.order]
    a.order.push('x-tampered')
    a.legs.push(-1)
    const b = regionStationRoute('creek')!
    expect(b.order).toEqual(before)
    expect(b).not.toBe(a)
  })
})
