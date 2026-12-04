import { describe, it, expect, vi } from 'vitest'

// 四带字标的锚点只由常量现算（ringRadiusAt 按方位角取半径），与玩家位置无关。
// 小地图每帧的带名行会调两次 bandMarks，第二次起不该再算一遍。
vi.mock('../shared/map', async (importOriginal) => {
  const m = await importOriginal<typeof import('../shared/map')>()
  return { ...m, ringRadiusAt: vi.fn(m.ringRadiusAt) }
})

import { ringRadiusAt } from '../shared/map'
import { bandMarks } from '../client/ui/worldMap'
import { miniBandLine } from '../client/ui/minimapOverlay'

describe('bandMarks 只现算一次', () => {
  it('第二次调用不再对四带的锚点半径重算', () => {
    bandMarks()
    vi.mocked(ringRadiusAt).mockClear()
    bandMarks()
    expect(vi.mocked(ringRadiusAt).mock.calls.length).toBe(0)
  })

  it('小地图带名行每帧的第二次调用不再重算锚点（只剩 nextBandGap 自己那一次）', () => {
    miniBandLine(1000, 1000)
    vi.mocked(ringRadiusAt).mockClear()
    miniBandLine(1000, 1000)
    expect(vi.mocked(ringRadiusAt).mock.calls.length).toBeLessThanOrEqual(1)
  })
})
