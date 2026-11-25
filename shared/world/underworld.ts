/**
 * 幽墟 —— 九域最下方的那一域：九层地府、封印门、腐蚀区与归返规则。
 *
 * 纯数据派生：层级、门、腐蚀区全部由确定性公式现算，不进协议、不进存档、
 * 不新起任何 id 联合类型。旧地图「中州·巴郡」照常可玩，这里只交付数据层，
 * 供后续地图/任务/传送接线。
 *
 * 设计口径：越深一层，腐蚀基数越高、封印门抗性要求越严、归返代价越大；
 * 腐蚀过载时普通归返被拒，只有归返护符能强行开路（代价翻倍）。
 *
 * ⚠ 层数、门名、腐蚀数值与护符规则是 demo 自创（官方没有任何幽墟数据）。
 */
import { MAP_W } from '../constants'
import { ringAt } from '../map'
import { WAYSTATIONS, type Waystation } from '../waystation'
import { landmarkOf, landmarkPos, type Landmark } from './landmarks'
import { REGIONS, type RegionId } from './regions'

/** 幽墟坐标域：与大世界 28800² 对齐（WORLD_SCALE=3）。 */
export const UNDERWORLD_DOMAIN = {
  width: MAP_W * 3,
  height: MAP_W * 3,
} as const

export interface UnderworldLayer {
  /** 0..8，0 是最浅一层，8 是最深处 */
  index: number
  id: string
  name: string
  /** 归一化深度，最浅 1/9、最深 1 */
  depth: number
  /** 该层的基础腐蚀值 0..1 */
  corruptionBase: number
  /** 通往下一层所需信物的字符串键（不新增 ItemId，R3 会挂到既有地标） */
  sealKey: string
  /** 从这一层归返上层的代价 */
  returnCost: number
}

/** 八道封印的信物暂以既有地标 id 命名；R3 起由 landmarkOf 真实解析。 */
const LAYER_SPECS = [
  { name: '一重·灰土', sealKey: 'lm-wangzhu', returnCost: 2 },
  { name: '二重·骨巷', sealKey: 'lm-sundong', returnCost: 5 },
  { name: '三重·忘川', sealKey: 'lm-tingxi', returnCost: 8 },
  { name: '四重·镜窟', sealKey: 'lm-qiantan', returnCost: 11 },
  { name: '五重·烬殿', sealKey: 'lm-duanque', returnCost: 14 },
  { name: '六重·锈狱', sealKey: 'lm-canbei', returnCost: 17 },
  { name: '七重·寒渊', sealKey: 'lm-chitie', returnCost: 20 },
  { name: '八重·无光', sealKey: 'lm-luanshi', returnCost: 23 },
  { name: '九重·归墟', sealKey: '', returnCost: 26 },
] as const

export const LAYERS: readonly UnderworldLayer[] = LAYER_SPECS.map((s, i) => ({
  index: i,
  id: `uw-${i + 1}`,
  name: s.name,
  depth: (i + 1) / LAYER_SPECS.length,
  corruptionBase: 0.1 + i * 0.08,
  sealKey: s.sealKey,
  returnCost: s.returnCost,
}))

/** 层序守门：只有 0..8 的整数才是真的层。 */
function validLayer(index: number): boolean {
  return Number.isInteger(index) && index >= 0 && index < LAYERS.length
}

/** 查不到层一律 null —— undefined 会让下游 `.name` 直接抛错。 */
export function layerOf(index: number): UnderworldLayer | null {
  return validLayer(index) ? LAYERS[index] : null
}

export interface SealGate {
  id: string
  from: number
  to: number
  key: string
  minResistance: number
  toll: number
}

/** 八道封印门，只连相邻两层；门的信物就是上一层给出的 sealKey。 */
export const SEAL_GATES: readonly SealGate[] = LAYERS.slice(0, -1).map((l, i) => ({
  id: `seal-${i}-${i + 1}`,
  from: i,
  to: i + 1,
  key: l.sealKey,
  minResistance: 0.15 + i * 0.09,
  toll: l.returnCost,
}))

export function gateOf(id: string): SealGate | null {
  return SEAL_GATES.find((g) => g.id === id) ?? null
}

/** 只找「从 from 往下一层」的门；逆行与跨层都不算。 */
export function gateFromTo(from: number, to: number): SealGate | null {
  return SEAL_GATES.find((g) => g.from === from && g.to === to) ?? null
}

export interface ExplorerState {
  layer: number
  /** 抗腐蚀 0..1 */
  resistance: number
  /** 持有的信物字符串键 */
  keys: readonly string[]
  /** 当前腐蚀值 0..1 */
  corruption: number
}

/** 腐蚀过载的阈值：超过它普通归返被拒。 */
export const CORRUPTION_LIMIT = 0.5
/** 归返护符：过载时唯一能强开归返的键（不是新 ItemId，只是字符串）。 */
export const RETURN_TALISMAN = 'return-talisman'

/** 信物列表可能来自未净化的外部状态；坏列表一律当作「没有钥匙」。 */
function hasKey(state: ExplorerState, key: string): boolean {
  return !!state && Array.isArray(state.keys)
    && state.keys.some((k) => typeof k === 'string' && k === key)
}

/**
 * 过门三件套：信物、抗性、腐蚀未过载。任一条不满足都挡回，
 * 这样封印门不是「走到就自动开」的摆设。坏门 / 坏状态也挡回，不抛错。
 */
export function canPassGate(gate: SealGate, state: ExplorerState): boolean {
  if (!gate || !state || !Number.isFinite(gate.minResistance)
    || !Number.isFinite(state.resistance) || !Number.isFinite(state.corruption)) return false
  return hasKey(state, gate.key)
    && state.resistance >= gate.minResistance
    && state.corruption < CORRUPTION_LIMIT
}

export interface CorruptionZone {
  id: string
  layer: number
  x: number
  y: number
  radius: number
  intensity: number
}

/** 每层一处腐蚀区，按 3×3 格栅落在幽墟域内；坐标与半径全是确定性公式。 */
export const CORRUPTION_ZONES: readonly CorruptionZone[] = LAYERS.map((l, i) => ({
  id: `cz-${l.id}`,
  layer: i,
  x: 4800 + (i % 3) * 9600,
  y: 4800 + Math.floor(i / 3) * 9600,
  radius: 900 + i * 120,
  intensity: 0.35 + i * 0.05,
}))

/**
 * 该层所有腐蚀区的叠加值，线性衰减、封顶 1。
 * 与 coastPointAt 一样是纯公式：同一点永远得到同一个值。
 */
export function corruptionAt(x: number, y: number, layer: number): number {
  // 坏坐标 / 坏层序不能回 0——0 会被下游当成「安全可通行」。按满载处理。
  if (!Number.isFinite(x) || !Number.isFinite(y) || !validLayer(layer)) return 1
  let total = 0
  for (const z of CORRUPTION_ZONES) {
    if (z.layer !== layer) continue
    const d = Math.hypot(x - z.x, y - z.y)
    total += z.intensity * Math.max(0, 1 - d / z.radius)
  }
  return Math.min(1, total)
}

export interface ReturnPlan {
  allowed: boolean
  /** -1 = 回到地面 */
  toLayer: number
  cost: number
  reason: string
}

/**
 * 归返：腐蚀可控就原路上层；过载时只有护符能开路，代价翻倍。
 * 腐蚀判定在「最浅层回地面」之前 —— 否则站在第一层带着满腐蚀也能免费脱身，
 * 封印与归返规则就各自说了两套话。越界层序不索引表，直接明确拒绝。
 */
export function planReturn(state: ExplorerState): ReturnPlan {
  if (!state || !Array.isArray(state.keys)) {
    return { allowed: false, toLayer: 0, cost: 0, reason: '状态非法，无法归返' }
  }
  const from = state.layer
  if (!validLayer(from)) {
    return { allowed: false, toLayer: from, cost: 0, reason: '层序越界，无法归返' }
  }
  const base = LAYERS[from].returnCost
  const up = from <= 0 ? -1 : from - 1
  // NaN 腐蚀不是「低于阈值」，而是不可判定 —— 按过载保守拒绝。
  if (!Number.isFinite(state.corruption) || state.corruption >= CORRUPTION_LIMIT) {
    if (!hasKey(state, RETURN_TALISMAN)) {
      return { allowed: false, toLayer: from, cost: 0, reason: '腐蚀过载，无归返护符' }
    }
    return { allowed: true, toLayer: up, cost: base * 2, reason: '护符抵消腐蚀，强制归返' }
  }
  if (from <= 0) return { allowed: true, toLayer: -1, cost: 0, reason: '已到最浅层，归返地面' }
  return { allowed: true, toLayer: up, cost: base, reason: '腐蚀可控，原路归返' }
}

/**
 * 封印信物不是新造的 ItemId，而是既有的一处地标：门上写的字符串键必须能
 * 在 landmarks 表里查到真东西，否则这扇门就是一把没有配钥匙的锁。
 * 坏门 / 原型键 / 未知 id 一律 null。
 */
export function sealRelic(gate: SealGate): Landmark | null {
  if (!gate || typeof gate.key !== 'string') return null
  return landmarkOf(gate.key)
}

/**
 * 地标坐标处的腐蚀值，与直接拿 landmarkPos 采样同点完全一致。
 * 坏 id 不给 0（会被当成安全），按满载拒绝。
 */
export function corruptionAtLandmark(id: string, layer: number): number {
  const lm = typeof id === 'string' ? landmarkOf(id) : null
  if (!lm) return 1
  const p = landmarkPos(lm)
  return corruptionAt(p.x, p.y, layer)
}

/**
 * 归返锚点借用既有的九座驿站：按 ringAt 的真实归带配到前四层。
 * 乱石岗没有驿站，第五层往下更没有 —— 这些层只能靠护符归返，
 * 不凭空造一个不存在于世界数据里的锚点。
 */
const BAND_ORDER: readonly RegionId[] = REGIONS.map((r) => r.id)

export function returnAnchorFor(layer: number): Waystation | null {
  if (!validLayer(layer) || layer >= BAND_ORDER.length) return null
  const band = BAND_ORDER[layer]
  return WAYSTATIONS.find((w) => ringAt(w.x, w.y) === band) ?? null
}

/** 层牌：层名 + 深度 + 腐蚀基数。坏层序给空串，不给「undefined 层」。 */
export function layerSign(index: number): string {
  const l = layerOf(index)
  if (!l) return ''
  return `${l.name} · 深度${Math.round(l.depth * 100)}% · 腐蚀${l.corruptionBase}`
}

/** 封印告示：信物名 + 抗性门槛 + 过路代价，坏门给空串。 */
export function gateNotice(gate: SealGate): string {
  const relic = sealRelic(gate)
  if (!gate || !relic) return ''
  return `${relic.name} · 抗${gate.minResistance} · 过路${gate.toll}`
}

/** 地图图例：层 / 封印 / 腐蚀 / 归返锚点四类，返回新数组。 */
export function underworldLegend(): Array<{ key: string; label: string; color: number }> {
  return [
    { key: 'layer', label: '幽墟层级', color: 0x4b3f63 },
    { key: 'seal', label: '封印门', color: 0xc9a227 },
    { key: 'corruption', label: '腐蚀区', color: 0x7d3b8c },
    { key: 'anchor', label: '归返锚点', color: 0x6ac4c8 },
  ]
}

export interface UnderworldAtlasRow {
  layer: number
  name: string
  relicName: string
  anchorName: string
  corruption: number
}

/** 九域图志的幽墟分页：逐层列出信物、锚点与腐蚀，全部现算不另存表。 */
export function underworldAtlasRows(): UnderworldAtlasRow[] {
  const rows: UnderworldAtlasRow[] = []
  for (const l of LAYERS) {
    const gate = gateFromTo(l.index, l.index + 1)
    rows.push({
      layer: l.index,
      name: l.name,
      relicName: gate ? sealRelic(gate)?.name ?? '' : '',
      anchorName: returnAnchorFor(l.index)?.name ?? '',
      corruption: l.corruptionBase,
    })
  }
  return rows
}
