import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { creekStationLine, travelZonePrepLine } from '../client/ui/travelInfo'
import { CREEK_STATION_IDS } from '../shared/creekStationsAchv'
import { ringAt } from '../shared/map'
import { ZONE_PREP_HINT } from '../shared/zonePrepHint'
import { WAYSTATIONS } from '../shared/waystation'

/** 审计接线：驿站页的两行读数分别来自 zonePrepHint / creekStationsAchv。 */
describe('travelInfo：驿站页的行前提示与溪谷巡礼进度', () => {
  it('脚下驿站按所在带给行前提示，坏坐标不画', () => {
    const w = WAYSTATIONS.find((s) => ringAt(s.x, s.y) === 'creek')!
    expect(travelZonePrepLine(w)).toBe(`行前：${ZONE_PREP_HINT.creek}`)
    expect(travelZonePrepLine(null)).toBe('')
    expect(travelZonePrepLine({ ...w, x: NaN })).toBe('')
    expect(travelZonePrepLine({ ...w, y: Infinity })).toBe('')
  })

  it('溪谷四驿进度从 visited 现算，未知/原型键不算', () => {
    expect(creekStationLine([])).toBe('溪谷巡礼 0/4')
    expect(creekStationLine(CREEK_STATION_IDS)).toBe('溪谷巡礼 4/4')
    expect(creekStationLine(null)).toBe('溪谷巡礼 0/4')
    expect(creekStationLine(['toString', 'xigu1'])).toBe('溪谷巡礼 1/4')
  })

  it('Menu 驿站页确实调用了这两条桥', () => {
    const src = readFileSync(new URL('../client/ui/Menu.ts', import.meta.url), 'utf8')
    expect(src).toContain('creekStationLine(v.visited)')
    expect(src).toContain('travelZonePrepLine(v.atStation)')
  })
})
