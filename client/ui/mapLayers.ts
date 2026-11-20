/**
 * 全屏地图的**分层开关列表**：纯数据，不碰 Phaser。
 *
 * 为什么要：一张图上同时有驿站、采集点、守关精英、中心村三老和「我」，
 * 四十四处采集点密起来会盖住驿站的名字。让玩家按层开关，就能「只看驿站」
 * 地读路网，而不用在一张糊成一片的图上找路。每层带一句图例文字，开关与
 * 图例同源，不会出现「关了这层但图例还在说它」。
 *
 * demo 自创：原作没有这么一张可分层缩放的全屏地图。
 */
export type LayerId = 'stations' | 'nodes' | 'elites' | 'npcs' | 'self'

export interface MapLayer {
  id: LayerId
  label: string
  visible: boolean
}

/** 层的固定顺序与图例文字。与 worldMap.ts 的 mapMarks / markerLegend 同一批东西 */
const DEFS: { id: LayerId; label: string }[] = [
  { id: 'stations', label: '驿站' },
  { id: 'nodes', label: '采集点' },
  { id: 'elites', label: '守关精英' },
  { id: 'npcs', label: '村中设施' },
  { id: 'self', label: '我' },
]

/**
 * 五层的可见性。`hidden` 里出现的 id 置为不可见；坏输入（非数组 / 未知 id）
 * 按空处理，于是默认全可见 —— 开关设置坏了不会让地图整张空白。
 */
export function mapLayerList(hidden?: readonly LayerId[]): MapLayer[] {
  const off = new Set<LayerId>(
    Array.isArray(hidden) ? hidden.filter((id): id is LayerId => DEFS.some((d) => d.id === id)) : [],
  )
  return DEFS.map((d) => ({ id: d.id, label: d.label, visible: !off.has(d.id) }))
}
