import { describe, expect, it } from 'vitest'
import { mapLayerList, type LayerId } from '../client/ui/mapLayers'

describe('mapLayerList — 全屏地图分层开关', () => {
  it('五层各一项，默认可见，携带图例文字', () => {
    const list = mapLayerList()
    expect(list.map((l) => l.id)).toEqual(['stations', 'nodes', 'elites', 'npcs', 'self'])
    for (const l of list) expect(l.visible).toBe(true)
    expect(list.every((l) => l.label.length > 0)).toBe(true)
  })

  it('传入隐藏集合时相应层变不可见', () => {
    const hidden: LayerId[] = ['nodes', 'elites']
    const list = mapLayerList(hidden)
    expect(list.find((l) => l.id === 'nodes')?.visible).toBe(false)
    expect(list.find((l) => l.id === 'stations')?.visible).toBe(true)
  })

  it('坏输入（非数组 / 未知 id）按空处理', () => {
    const list = mapLayerList('bad' as unknown as LayerId[])
    expect(list.every((l) => l.visible)).toBe(true)
    const list2 = mapLayerList(['ghost' as LayerId])
    expect(list2.every((l) => l.visible)).toBe(true)
  })
})
