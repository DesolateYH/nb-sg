/**
 * 区域环境旁白 —— 每带三句会动的白话，按 tick 慢慢轮换。
 *
 * 为什么要做：`regionEcho` 说「你做了什么」，环境旁白说「这里正在发生什么」——
 * 竹影晃过碑面、溪水冲下一块玉、风把碎石卷成一小股。三句一轮、每句 20 秒
 * （400 tick），两端从同一个 tick 现算同一句，不进协议、不进存档。
 *
 * ⚠ 周期数值与全部旁白是 demo 自创（官方无环境旁白）。
 */
export type AmbientTerrain = 'bamboo' | 'creek' | 'ruins' | 'scree'

/** 每句旁白持续 400 tick = 20 秒。demo 自创 */
export const AMBIENT_PERIOD = 400

export const AMBIENT_TERRAINS: readonly AmbientTerrain[] = ['bamboo', 'creek', 'ruins', 'scree'] as const

const LINES: Record<AmbientTerrain, readonly string[]> = {
  bamboo: [
    '一阵风过，竹梢齐齐弯下，又慢慢直起。',
    '有只山雀在枝头跳了两下，飞进竹海深处。',
    '竹叶的影子在地面移动，像水在流。',
  ],
  creek: [
    '溪水冲下一块碎石，撞在滩石上弹了一下。',
    '芦苇丛里扑棱一声，有水鸟惊起。',
    '水面的光斑随波纹晃动，晃到岸上。',
  ],
  ruins: [
    '一片枯叶从断墙顶上打着旋落下。',
    '风穿过汉阙的缺口，发出低低的哨音。',
    '残碑的影子一点点挪过铺石。',
  ],
  scree: [
    '几粒碎石从坡上滚下，停在靴边。',
    '谷风卷起一小股沙，很快又落下。',
    '远处的精英换了个姿势，影子在石面上拉长。',
  ],
}

const isTerrain = (t: unknown): t is AmbientTerrain =>
  typeof t === 'string' && Object.prototype.hasOwnProperty.call(LINES, t)

export function ambientLines(terrain: unknown): string[] {
  if (!isTerrain(terrain)) return []
  return LINES[terrain].map((s) => s)
}

export function ambientLine(terrain: unknown, tick: number): string {
  if (!isTerrain(terrain)) return ''
  if (!Number.isFinite(tick) || tick < 0 || !Number.isInteger(tick)) return ''
  const rows = LINES[terrain]
  return rows[Math.floor(tick / AMBIENT_PERIOD) % rows.length]
}
