import { describe, it, expect, vi, afterEach } from 'vitest'
import { zoneLegendItems } from '../client/ui/worldMap'
import { zoneTitle } from '../client/ui/zoneBanner'

afterEach(() => vi.restoreAllMocks())

const ORDER = ['bamboo', 'creek', 'ruins', 'scree'] as const

describe('zoneLegendItems 静态预计算', () => {
  it('不再每帧 split 静态地带名', () => {
    const spy = vi.spyOn(String.prototype, 'split')
    const items = zoneLegendItems()
    expect(spy).not.toHaveBeenCalled()
    expect(items).toEqual(ORDER.map((t) => ({
      color: expect.any(Number),
      text: zoneTitle(t).name.split(' · ')[1] ?? zoneTitle(t).name,
    })))
  })

  it('返回新对象，调用方改动不污染下次', () => {
    zoneLegendItems()[0]!.text = '改坏'
    expect(zoneLegendItems()[0]!.text).not.toBe('改坏')
  })
})
