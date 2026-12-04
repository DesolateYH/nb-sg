import { describe, it, expect, vi } from 'vitest'

// 计数 ringAt 调用：regionAt 经 shared/map 的 ringAt 判带，静态表（驿站/采集点/刷怪点）
// 每次 regionGoals 都要逐个判一遍。输入（分区 id）不变时结果不变，第二次不该再判。
vi.mock('../shared/map', async (importOriginal) => {
  const m = await importOriginal<typeof import('../shared/map')>()
  return { ...m, ringAt: vi.fn(m.ringAt) }
})

import { ringAt } from '../shared/map'
import { regionDailyGoal } from '../shared/world/regionDailyGoal'

describe('regionDailyGoal 静态部分只算一次', () => {
  it('同一分区第二次调用不再对驿站 / 采集点 / 刷怪点逐个判带', () => {
    regionDailyGoal('bamboo', [], 0)
    vi.mocked(ringAt).mockClear()
    regionDailyGoal('bamboo', ['cun'], 1)
    expect(vi.mocked(ringAt).mock.calls.length).toBe(0)
  })
})
