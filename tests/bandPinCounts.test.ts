import { describe, expect, it } from 'vitest'
import { bandPinCounts } from '../client/ui/bandPins'
import { GATHER_NODES } from '../shared/gather'
import { MOB_SPAWNS } from '../shared/mobs'
import { ringAt, type Terrain } from '../shared/map'

describe('bandPinCounts — 四带地图标记计数', () => {
  it('四带各一项，采集点与精英按所在带分别计数', () => {
    const bands: Terrain[] = ['bamboo', 'creek', 'ruins', 'scree']
    const counts = bandPinCounts()
    expect(Object.keys(counts).sort()).toEqual([...bands].sort())
    for (const b of bands) {
      expect(counts[b].nodes).toBe(GATHER_NODES.filter((n) => ringAt(n.x, n.y) === b).length)
      expect(counts[b].elites).toBe(
        MOB_SPAWNS.filter((s) => s.elite && ringAt(s.x, s.y) === b).length,
      )
    }
  })

  it('每带采集点数量为正、精英按刷新点所在带归属', () => {
    const counts = bandPinCounts()
    for (const b of ['bamboo', 'creek', 'ruins', 'scree'] as Terrain[]) {
      expect(counts[b].nodes).toBeGreaterThan(0)
    }
    // 六只精英合计落在四带上
    const total = Object.values(counts).reduce((a, c) => a + c.elites, 0)
    expect(total).toBe(MOB_SPAWNS.filter((s) => s.elite).length)
  })
})
