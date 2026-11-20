import { describe, it, expect } from 'vitest'
import type { Terrain } from '../shared/map'
import { zoneTitle } from '../client/ui/zoneBanner'
import { zoneDangerText } from '../shared/zoneDanger'
import { zoneBannerSub } from '../client/ui/zoneBannerSub'

const ORDER: Terrain[] = ['bamboo', 'creek', 'ruins', 'scree']

describe('跨带横幅副题', () => {
  it('副题保留原地带说明，再接危险评级', () => {
    for (const t of ORDER) {
      const s = zoneBannerSub(t)
      expect(s).toContain(zoneTitle(t).sub)
      expect(s).toContain(zoneDangerText(t))
    }
  })

  it('四带危险星不同，读得出越往外越凶', () => {
    const stars = ORDER.map((t) => (zoneBannerSub(t).match(/★/g) ?? []).length)
    expect(stars).toEqual([1, 2, 3, 4])
  })

  it('未知地带退化成原副题（不改既有文案），不抛', () => {
    expect(zoneBannerSub('nope' as Terrain)).toBe(zoneTitle('nope' as Terrain).sub)
  })
})
