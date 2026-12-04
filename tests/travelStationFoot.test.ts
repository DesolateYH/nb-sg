import { describe, expect, it } from 'vitest'
import { stationFootLines } from '../client/ui/travelFoot'
import { WAYSTATIONS } from '../shared/waystation'
import { poiComposition } from '../shared/world/poiComposition'
import { poiLandmarkHint } from '../shared/world/poiLandmarkHint'

describe('stationFootLines：驿站页「脚下」那一站的周边两行', () => {
  it('已知驿站：先给最近地标的方位，再给周边构成，与两张派生表逐字一致', () => {
    const w = WAYSTATIONS[0]
    const lines = stationFootLines(w.id)
    expect(lines).toEqual([
      poiLandmarkHint(w.id)!.line,
      poiComposition(w.id)!.summary,
    ])
  })

  it('每座驿站都给出两行非空文案', () => {
    for (const w of WAYSTATIONS) {
      const lines = stationFootLines(w.id)
      expect(lines).toHaveLength(2)
      expect(lines.every((l) => l.length > 0)).toBe(true)
    }
  })

  it('未知 id、非字符串、原型链键一律返回空数组，不抛错', () => {
    expect(stationFootLines('no-such-station')).toEqual([])
    expect(stationFootLines(undefined)).toEqual([])
    expect(stationFootLines(42)).toEqual([])
    expect(stationFootLines('toString')).toEqual([])
    expect(stationFootLines('__proto__')).toEqual([])
  })
})
