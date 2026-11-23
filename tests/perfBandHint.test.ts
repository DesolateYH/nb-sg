import { describe, it, expect, vi, afterEach } from 'vitest'
import { bandHint } from '../client/ui/worldMap'
import type { Terrain } from '../shared/map'

afterEach(() => vi.restoreAllMocks())

const BANDS: Terrain[] = ['bamboo', 'creek', 'ruins', 'scree']

describe('bandHint 静态预计算', () => {
  it('不再每帧对采集点/刷怪点做全表 find', () => {
    const spy = vi.spyOn(Array.prototype, 'find')
    const hints = BANDS.map(bandHint)
    expect(spy).not.toHaveBeenCalled()
    expect(hints.every((h) => typeof h === 'string' && h.length > 0)).toBe(true)
  })

  it('四带提示互不相同（早退没有把文案合并）', () => {
    expect(new Set(BANDS.map(bandHint)).size).toBe(4)
  })
})
