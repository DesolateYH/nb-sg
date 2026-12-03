import { describe, expect, it } from 'vitest'
import { poiStationCard } from '../shared/world/poiStationCard'
import { poiComposition } from '../shared/world/poiComposition'
import { poiDangerLevel } from '../shared/world/poiDangerLevel'
import { poiLandmarkHint } from '../shared/world/poiLandmarkHint'
import { regionAt, REGIONS } from '../shared/world/regions'
import { WAYSTATIONS } from '../shared/waystation'

describe('poiStationCard', () => {
  it('未知 / 非字符串 id 返回 null（含原型链键）', () => {
    for (const bad of [undefined, null, 4, 'nope', 'constructor', '__proto__']) {
      expect(poiStationCard(bad, [])).toBeNull()
    }
  })

  it('每座驿站的带名、车费、等级、构成、地标提示都与各自模块一致', () => {
    for (const w of WAYSTATIONS) {
      const c = poiStationCard(w.id, [])!
      expect(c.stationId).toBe(w.id)
      const band = REGIONS.find((r) => r.id === regionAt(w.x, w.y)?.id)!
      expect(c.bandName).toBe(band.name)
      expect(c.summary).toBe(poiComposition(w.id)!.summary)
      expect(c.danger).toBe(poiDangerLevel(w.id)!.text)
      expect(c.landmark).toBe(poiLandmarkHint(w.id)!.line)
    }
  })

  it('车费：中心村写「中心村免费」，其余写「车费 N 五铢」', () => {
    for (const w of WAYSTATIONS) {
      const c = poiStationCard(w.id, [])!
      if (w.fee === 0) expect(c.fee).toBe('中心村免费')
      else expect(c.fee).toBe(`车费 ${w.fee} 五铢`)
    }
  })

  it('visited 只在驿站确实被踏勘过时为 true，并影响 status 文案', () => {
    const w = WAYSTATIONS[1]
    expect(poiStationCard(w.id, [])!.visited).toBe(false)
    expect(poiStationCard(w.id, [])!.status).toBe('尚未踏勘')
    const got = poiStationCard(w.id, [w.id, null, 'constructor'] as unknown as string[])!
    expect(got.visited).toBe(true)
    expect(got.status).toBe('已踏勘')
    expect(poiStationCard(w.id, 'abc' as unknown as string[])!.visited).toBe(false)
    // 只踏勘了别的驿站，本驿站仍是未踏勘
    expect(poiStationCard(w.id, [WAYSTATIONS[0].id])!.visited).toBe(w.id === WAYSTATIONS[0].id)
  })

  it('lines 固定 5 行，且不含 NaN / undefined', () => {
    for (const w of WAYSTATIONS) {
      const c = poiStationCard(w.id, [])!
      expect(c.lines).toHaveLength(5)
      expect(c.lines.join('\n')).not.toMatch(/NaN|undefined/)
      expect(c.lines[0]).toBe(`${w.name}（${c.bandName}）`)
    }
  })
})
