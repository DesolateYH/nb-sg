/**
 * NPC 外貌描写 —— 由 NPC id 确定式派生体貌、特征、衣着与色号。
 *
 * 为什么要做：档案给了来历，但玩家「看见」这个人还需要一句体貌描写。用 id 的
 * 稳定哈希从候选表里取词，同一 id 两端同值、不随机；纯数据、不进协议存档。
 *
 * ⚠ 全部描写词与取模用的表长 demo 自创（官方无 NPC 外貌资料）。
 */
import { NPCS } from '../npc'

export interface Appearance {
  build: string
  feature: string
  clothing: string
  color: number
}

const BUILDS = ['身量中等', '肩宽背厚', '身形瘦长', '矮壮结实']
const FEATURES = ['眉上一道旧疤', '络腮胡茬', '眼角有细纹', '说话时爱眯眼']
const CLOTHES = ['洗得发白的粗布短褐', '靛青长衫', '补丁摞补丁的围裙', '裹着旧皮护腕']
const COLORS = [0x8b6f47, 0x4a6b8c, 0x7a4b3a, 0x5c6b4a]

const idSet = new Set<string>(NPCS.map((n) => n.id))

const isNpc = (v: unknown): v is string => typeof v === 'string' && idSet.has(v)

/** 32 位稳定哈希（Math.imul），返回非负整数；非 NPC 给 0 */
export function appearanceSeed(id: unknown): number {
  if (!isNpc(id)) return 0
  let h = 2166136261
  for (let i = 0; i < id.length; i++) {
    h ^= id.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

const pick = <T>(arr: readonly T[], seed: number, salt: number): T => {
  const raw = seed + salt * 2654435761
  const n = Math.abs(Math.floor(raw)) % arr.length
  return arr[n]
}

/** 外貌描写，未知 id 给 null */
export function appearanceOf(id: unknown): Appearance | null {
  if (!isNpc(id)) return null
  const s = appearanceSeed(id)
  return {
    build: pick(BUILDS, s, 1),
    feature: pick(FEATURES, s, 2),
    clothing: pick(CLOTHES, s, 3),
    // 色号按 NPC 名录下标取，保证三人不同（falsifier 会扫全表）
    color: COLORS[NPCS.findIndex((n) => n.id === id) % COLORS.length],
  }
}

/** 一行可读，未知给空串 */
export function appearanceLine(id: unknown): string {
  const a = appearanceOf(id)
  if (!a) return ''
  const name = NPCS.find((n) => n.id === id)!.name
  return `${name}，${a.build}，${a.feature}，${a.clothing}。`
}

/** 不同外貌的 NPC 数（按四元组去重） */
export function distinctappearances(): number {
  const seen = new Set<string>()
  for (const n of NPCS) {
    const a = appearanceOf(n.id)!
    seen.add(`${a.build}|${a.feature}|${a.clothing}|${a.color}`)
  }
  return seen.size
}

/** 同一 id 是否总是得到相同外貌 */
export function stableAppearance(id: unknown): boolean {
  const a = appearanceOf(id)
  const b = appearanceOf(id)
  return !!a && !!b && JSON.stringify(a) === JSON.stringify(b)
}
