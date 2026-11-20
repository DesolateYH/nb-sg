import { describe, it, expect } from 'vitest'
import type { Terrain } from '../shared/map'
import { zoneTitle } from '../client/ui/zoneBanner'
import { zoneLevelBand } from '../shared/zoneEcology'
import { zoneDangerText } from '../shared/zoneDanger'
import { zoneSummary } from '../client/ui/zoneSummary'

const ORDER: Terrain[] = ['bamboo', 'creek', 'ruins', 'scree']

describe('分区一句话', () => {
  it('带名+推荐等级带+危险星级拼成一句', () => {
    for (const t of ORDER) {
      const s = zoneSummary(t)
      expect(s).toContain(zoneTitle(t).name)
      const band = zoneLevelBand(t)
      expect(s).toContain(`Lv.${band.min}`)
      expect(s).toContain(zoneDangerText(t))
    }
  })

  it('四带推荐等级递进，读出来是一条路线', () => {
    const bands = ORDER.map((t) => zoneLevelBand(t).min)
    for (let i = 1; i < bands.length; i++) expect(bands[i]).toBeGreaterThan(bands[i - 1])
  })

  it('未知地带退化成空串，不漏 NaN/undefined', () => {
    for (const bad of ['nope', '', 'toString', 42, null] as any[]) {
      const s = zoneSummary(bad)
      expect(s).toBe('')
      expect(s).not.toMatch(/NaN|undefined/)
    }
  })
})
