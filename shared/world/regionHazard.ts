/**
 * 区域险境 —— 每带两条「走这一带要留神」的地形小警示，按坐标确定抽取。
 *
 * 为什么要做：四带的危险现在只由怪的等级表达，地面本身是安全的。险境层给每带两种
 * 纯粹的文字提示（不掉血、不改移动、不进协议），让「走进乱石岗」除了怪更强之外，
 * 还有一句「脚下碎石在滚」的现场感。坐标哈希决定抽到哪一条，两端同坐标必同结果。
 *
 * ⚠ 全部险境名称与文案是 demo 自创（官方无地形险境系统）。
 */
export type HazardTerrain = 'bamboo' | 'creek' | 'ruins' | 'scree'

export const HAZARD_TERRAINS: readonly HazardTerrain[] = ['bamboo', 'creek', 'ruins', 'scree'] as const

export interface Hazard {
  name: string
  text: string
}

const HAZARDS: Record<HazardTerrain, readonly Hazard[]> = {
  bamboo: [
    { name: '绊根', text: '竹根横过路面，脚下一绊——幸好没摔。' },
    { name: '落竹', text: '一根老竹忽然坠落，碎叶落了你一身。' },
  ],
  creek: [
    { name: '滑滩', text: '滩上卵石湿滑，脚下打了个趔趄。' },
    { name: '暗流', text: '水底暗流拉了一下脚踝，水声太大，没人察觉。' },
  ],
  ruins: [
    { name: '碎瓦', text: '断墙下的碎瓦硌得鞋底发疼。' },
    { name: '塌墙', text: '一截墙头塌下来，尘土里混着旧木头的味道。' },
  ],
  scree: [
    { name: '滚石', text: '几粒碎石从坡上滚下，打在靴面上。' },
    { name: '风口', text: '谷风卷着沙从缝里灌进来，睁不开眼。' },
  ],
}

const isTerrain = (t: unknown): t is HazardTerrain =>
  typeof t === 'string' && Object.prototype.hasOwnProperty.call(HAZARDS, t)

export function hazardsIn(terrain: unknown): Hazard[] {
  if (!isTerrain(terrain)) return []
  return HAZARDS[terrain].map((h) => ({ ...h }))
}

export function hazardAt(terrain: unknown, x: number, y: number): Hazard | null {
  if (!isTerrain(terrain)) return null
  if (!Number.isFinite(x) || !Number.isFinite(y)) return null
  const rows = HAZARDS[terrain]
  const raw = Math.floor(x / 137) + Math.floor(y / 91)
  // JS 的 % 保留符号：负坐标会得到 -1，rows[-1] 是 undefined。先归一化到 0..len-1
  const idx = ((raw % rows.length) + rows.length) % rows.length
  return { ...rows[idx] }
}
