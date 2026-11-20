import { describe, it, expect } from 'vitest'
import { zoneBanner } from '../shared/world/lore'
import { CENTER_X, CENTER_Y } from '../shared/constants'
import { placeNameOf } from '../shared/world/lore'
import { regionAt } from '../shared/world/regions'

describe('zoneBanner 分区横幅文案', () => {
  it('中心村返回含所在地名与等级带的文案', () => {
    const b = zoneBanner(CENTER_X, CENTER_Y)
    expect(b).toContain(placeNameOf('bamboo'))
    expect(b).toContain('Lv.')
  })

  it('外带坐标返回对应地名', () => {
    const b = zoneBanner(CENTER_X + 4700, CENTER_Y + 4700)
    expect(regionAt(CENTER_X + 4700, CENTER_Y + 4700)?.id).toBe('scree')
    expect(b).toContain(placeNameOf('scree'))
  })

  it('每个带都能产出对应地名文案', () => {
    const pts = [
      [CENTER_X, CENTER_Y],
      [CENTER_X + 1700, CENTER_Y],
      [CENTER_X + 2900, CENTER_Y],
      [CENTER_X + 4600, CENTER_Y],
    ]
    for (const [x, y] of pts) {
      const band = regionAt(x, y)?.id
      expect(band).toBeDefined()
      expect(zoneBanner(x, y)).toContain(placeNameOf(band!))
    }
  })

  it('非有限与图外坐标返回空串', () => {
    expect(zoneBanner(NaN, CENTER_Y)).toBe('')
    expect(zoneBanner(CENTER_X, Infinity)).toBe('')
    expect(zoneBanner(-5, CENTER_Y)).toBe('')
    expect(zoneBanner(CENTER_X, 99999)).toBe('')
  })
})
