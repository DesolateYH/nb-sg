/**
 * 分区展示层 —— 把既有的四带地貌（shared/map 的 Terrain / ringAt）包装成带名字与
 * 风物的「分区」。这是地图扩张的地基：城镇 / 地标 / 图志 / 区域等级带都引用这里的
 * RegionId，而不是各自再写一套 'bamboo' | 'creek' | ... 的字符串常量。
 *
 * ⚠ 分区的名字与风物是 demo 自创（官方只给了地名「巴郡东郊」，没有分区名录）；
 * 带的几何判定完全复用 ringAt，所以「看着是哪一带」与「判定是哪一带」永远同源，
 * 不会出现地面画成溪谷、文案却写古迹的错层。
 */
import { ringAt, type Terrain } from '../map'
import { MAP_H, MAP_W } from '../constants'
import { placeNameOf } from './lore'

export type RegionId = Terrain

export interface Region {
  id: RegionId
  /** 展示名。demo 自创 */
  name: string
  /** 一句话风物。demo 自创 */
  blurb: string
}

/** 由内到外四带。顺序即难度 / 等级带顺序，其它模块用 index 表达「越外越强」 */
export const REGIONS: readonly Region[] = [
  { id: 'bamboo', name: '竹林', blurb: '村外的青竹，风过成浪，蛇与猕猴出没。' },
  { id: 'creek', name: '溪谷', blurb: '浅滩蜿蜒，芦苇没膝，水声盖住脚步。' },
  { id: 'ruins', name: '古迹', blurb: '断墙与汉阙埋在荒草里，残玉随处可见。' },
  { id: 'scree', name: '乱石岗', blurb: '谷壁脚下的崩石，赤铁矿与守关精英盘踞。' },
] as const

const BY_ID = new Map<RegionId, Region>(REGIONS.map((r) => [r.id, r]))

/** id 是不受信任的输入（存档 / 消息），先收窄再查表。原型链键查不到。 */
export function regionOf(id: string): Region | null {
  if (typeof id !== 'string') return null
  return BY_ID.get(id as RegionId) ?? null
}

/**
 * 世界坐标落在哪一分区。ringAt 才是唯一的几何判定，这里只做守门与包装：
 * 非有限 / 图外坐标不产出一个假带（坏快照与越界点击都可能喂进来）。
 */
export function regionAt(x: number, y: number): Region | null {
  if (!Number.isFinite(x) || !Number.isFinite(y)) return null
  if (x < 0 || y < 0 || x > MAP_W || y > MAP_H) return null
  const id = ringAt(x, y)
  return BY_ID.get(id) ?? null
}

/**
 * 分区推荐等级带。⚠ 全部是 **demo 自创** 的平衡值（官方不公布分区等级）：
 * 四带逐级抬高，配合既有的怪等级（竹叶青 1 / 小猕猴 2 / 红貂 3 / 小红猪 5），
 * 让「越往外越强」从一句说法变成玩家看得见的数字。
 * 等级带不进协议、不进存档，两端各算各的 —— 和属性从 level 现算是同一套论证。
 */
const LEVEL_BANDS: Record<RegionId, { min: number; max: number }> = {
  bamboo: { min: 1, max: 5 },
  creek: { min: 5, max: 10 },
  ruins: { min: 10, max: 18 },
  scree: { min: 18, max: 30 },
}

/**
 * 某带的内外相邻带。由内到外的顺序就是 difficulty 顺序：
 * 最内带没有更内的、最外带没有更外的，用 null 表示边界。
 * 未知 id / 原型键 / 非字符串返回 null。
 */
/**
 * 分区显示标签：地名 + 推荐等级带，用于分区列表 / 图志的一行摘要。
 * 与 zoneBanner 同款文案，但按 id 而非坐标取（列表里没有坐标时也能用）。
 * 未知 id / 原型键 / 非字符串返回空串。
 */
export function regionLabel(id: string): string {
  const lv = regionLevelRange(id)
  if (!lv) return ''
  const name = placeNameOf(id)
  return name ? `${name} · ${lv.text}` : ''
}

export function regionNeighbors(
  id: string,
): { inner: RegionId | null; outer: RegionId | null } | null {
  if (typeof id !== 'string') return null
  const idx = REGIONS.findIndex((r) => r.id === id)
  if (idx < 0) return null
  return {
    inner: idx > 0 ? REGIONS[idx - 1].id : null,
    outer: idx < REGIONS.length - 1 ? REGIONS[idx + 1].id : null,
  }
}

export function regionLevelRange(id: string): { min: number; max: number; text: string } | null {
  if (typeof id !== 'string') return null
  if (!Object.prototype.hasOwnProperty.call(LEVEL_BANDS, id)) return null
  const b = LEVEL_BANDS[id as RegionId]
  return { ...b, text: `Lv.${b.min}~${b.max}` }
}

/**
 * 沿两点直线采样，列出依次经过的分区（相邻去重）。供「从 A 到 B 会穿过哪些带」
 * 的路线提示用。采样步长固定 40px（远小于最窄带的宽度），不会跳带；反向走
 * 采样顺序相反，结果自然反过来。非有限坐标返回空数组。
 */
export function regionsBetween(
  x1: number, y1: number, x2: number, y2: number,
): RegionId[] {
  if (![x1, y1, x2, y2].every(Number.isFinite)) return []
  const dist = Math.hypot(x2 - x1, y2 - y1)
  // 极端有限坐标（±1e308）相减会溢出成 Infinity，使 steps=Infinity、循环永不结束；
  // 距离非有限时退化为只取两个端点，绝不进死循环
  if (!Number.isFinite(dist)) {
    const a = regionAt(x1, y1)
    const b = regionAt(x2, y2)
    const out0: RegionId[] = []
    if (a && out0[out0.length - 1] !== a.id) out0.push(a.id)
    if (b && out0[out0.length - 1] !== b.id) out0.push(b.id)
    return out0
  }
  const steps = Math.max(1, Math.ceil(dist / 40))
  const out: RegionId[] = []
  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    const r = regionAt(x1 + (x2 - x1) * t, y1 + (y2 - y1) * t)
    if (!r) continue
    if (out[out.length - 1] !== r.id) out.push(r.id)
  }
  return out
}
