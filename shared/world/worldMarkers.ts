/**
 * 世界地图标记与图例 —— 把散在各张表里的「图上该画什么」汇成一处。
 *
 * 为什么要有这一层：worldMap.ts 已经会给旧四带画驿站 / 精英 / 地标，但九域大世界
 * 的域名、关隘、世界首领、渡口各有各的出处（gateNetwork / worldBoss / waystationLore /
 * landmarks）。地图要画一张完整的九域图，不能到每个模块里各抄一遍坐标公式：那会让
 * 「域中心在哪」「关隘锚点在哪」出现两份定义，一改就漂。这里统一从既有静态表现算，
 * 不新增任何实体 id、不进协议、不进存档，纯数据可在 node 下直接单测。
 *
 * 坐标来源逐项说明：
 * - 九域：GATE_NODES 是行优先 3×3 格栅，下标即列/行，中心 = CENTER + (index-1)*MAP，
 *   与 gateNetwork.gateAnchor 用的是同一套坐标系，不另抄一张格表。
 * - 关隘：gateAnchor（相邻域中心的中点）；名字/ id 直接取 GATES。
 * - 世界首领：候选点取 MOB_SPAWNS 的 elite 刷新点；当前那一只完全交给 worldBossAt。
 * - 渡口：本 worktree 尚无 coastline.ts，所以不新造港口实体 —— 从既有驿站碑文
 *   （waystationLore）里带「渡 / 岸 / 筏」的节点派生，坐标仍走驿站表；
 *   浅滩渡本就是地标，留在地标类别，不在渡口里重复一次（id 全局唯一）。
 * - 地标：LANDMARKS + landmarkPos。
 *
 * ⚠ 图例分组文字（九域 / 关隘 / 世界首领 / 渡口 / 地标）与 boss 候选点的「守关精英」
 * 前缀是 demo 自创的展示文案；所有 id 与名字都是既有表里的真值。
 */
import { CENTER_X, CENTER_Y, MAP_H, MAP_W } from '../constants'
import { MOB_SPAWNS, MOBS } from '../mobs'
import { waystationOf } from '../waystation'
import { worldBossAt } from '../worldBoss'
import { GATE_NODES, GATES, gateAnchor, gateNodeName } from './gateNetwork'
import { LANDMARKS, landmarkPos } from './landmarks'
import { allWaystationLore } from './waystationLore'
import { provinceLoreAt } from './provinceLore'

export type WorldMarkerKind = 'province' | 'gate' | 'boss' | 'port' | 'landmark'

export interface WorldMarker {
  /** 既有实体的 id：GateNode / GateId / spawn id / WaystationId / 地标 id */
  id: string
  kind: WorldMarkerKind
  /** 既有名字或既有碑文标题 */
  name: string
  x: number
  y: number
  /** 图例分组文字 */
  group: string
}

export interface WorldLegendRow {
  kind: WorldMarkerKind
  label: string
  count: number
}

/** 九域标记：中心按格栅下标现算，名字走 gateNodeName（坏 id 已有守门） */
export function provinceMarkers(): WorldMarker[] {
  return GATE_NODES.map((node, i) => ({
    id: node,
    kind: 'province',
    name: gateNodeName(node),
    x: CENTER_X + ((i % 3) - 1) * MAP_W,
    y: CENTER_Y + (Math.floor(i / 3) - 1) * MAP_H,
    group: '九域',
  }))
}

/** 十二道关隘：锚点复用 gateAnchor，锚点算不出来的行直接跳过，绝不产出 NaN */
export function gateMarkers(): WorldMarker[] {
  const out: WorldMarker[] = []
  for (const g of GATES) {
    const a = gateAnchor(g.id)
    if (!a) continue
    out.push({ id: g.id, kind: 'gate', name: g.name, x: a.x, y: a.y, group: '关隘' })
  }
  return out
}

/** 世界首领候选点：六只守关精英的既有刷新点，名字拼既有怪名 */
export function bossMarkers(): WorldMarker[] {
  const out: WorldMarker[] = []
  for (const s of MOB_SPAWNS) {
    if (!s.elite) continue
    out.push({
      id: s.id,
      kind: 'boss',
      name: `守关精英·${MOBS[s.type]?.name ?? ''}`,
      x: s.x,
      y: s.y,
      group: '世界首领',
    })
  }
  return out
}

/** 当前世界首领：窗口/轮换/倍率全部交给 worldBossAt，这里只换一种表现形状 */
export function activeBossMarker(tick: number): WorldMarker | null {
  const b = worldBossAt(tick)
  if (!b) return null
  return { id: b.id, kind: 'boss', name: b.name, x: b.x, y: b.y, group: '世界首领' }
}

/** 碑文/名字里写明渡口、水岸或竹筏的既有节点 */
const CROSSING_WORD = /渡|岸|筏/

/**
 * 渡口标记：从既有驿站碑文派生，id 都是真驿站，不新造港口实体。
 * 坐标取驿站表，碑文标题比驿站名更能说明「这是个渡口」；地标另归 landmark，
 * 同一个实体不在两类里各画一次（markerById 才有唯一解）。
 */
export function portMarkers(): WorldMarker[] {
  const out: WorldMarker[] = []
  for (const lore of allWaystationLore()) {
    if (!CROSSING_WORD.test(lore.title) && !CROSSING_WORD.test(lore.text)) continue
    const w = waystationOf(lore.id)
    if (!w) continue
    out.push({
      id: w.id,
      kind: 'port',
      name: lore.title || w.name,
      x: w.x,
      y: w.y,
      group: '渡口',
    })
  }
  return out
}

/** 地标标记：八处既有地标，坐标由 landmarkPos 现算 */
export function landmarkMarkers(): WorldMarker[] {
  return LANDMARKS.map((l) => {
    const p = landmarkPos(l)
    return { id: l.id, kind: 'landmark', name: l.name, x: p.x, y: p.y, group: '地标' }
  })
}

/**
 * 一张图上要画的全部标记。顺序固定为九域 → 关隘 → 世界首领 → 渡口 → 地标：
 * 画法按这个顺序逐层叠，后画的压在先画的上面。
 */
export function worldMarkers(): WorldMarker[] {
  return [
    ...provinceMarkers(),
    ...gateMarkers(),
    ...bossMarkers(),
    ...portMarkers(),
    ...landmarkMarkers(),
  ]
}

/** 五种标记类别的固定顺序，冻结共享；图例行与审计都按这份顺序 */
export const WORLD_MARKER_KINDS: readonly WorldMarkerKind[] = Object.freeze([
  'province', 'gate', 'boss', 'port', 'landmark',
])
const LEGEND_LABEL: Record<WorldMarkerKind, string> = {
  province: '九域',
  gate: '关隘',
  boss: '世界首领',
  port: '渡口',
  landmark: '地标',
}

/** 图例逐类计数：从当次标记现算，不写死数量；返回新对象，改一行不影响下次调用 */
export function worldMarkerLegend(): WorldLegendRow[] {
  const marks = worldMarkers()
  return WORLD_MARKER_KINDS.map((kind) => ({
    kind,
    label: LEGEND_LABEL[kind],
    count: marks.filter((m) => m.kind === kind).length,
  }))
}

/** 按既有 id 取标记；外部 id 先收窄为字符串，原型链键与坏值回 null */
export function markerById(id: unknown): WorldMarker | null {
  if (typeof id !== 'string') return null
  return worldMarkers().find((m) => m.id === id) ?? null
}

/**
 * 外部传入的标记候选（普通对象）：只认这五个字段，坐标与 id 一律当作未知值先收窄。
 * 这是给调用方叠加自定义图元用的窄守门，产出仍是既有实体的 id，不新造实体。
 */
export interface WorldMarkerInput {
  id: unknown
  kind: unknown
  name: unknown
  x: unknown
  y: unknown
}

/** 内建标记共 38 个；超过这个数的批量输入视为异常，整体拒绝 */
export const MAX_MARKER_INPUT = 38

/**
 * 单条候选 → canonical 标记（可独立复用）：只处理普通对象；字段各读一次后收窄，
 * 真 id 且 id 属于给定 kind 才继续；输出全部字段来自 markerById 真表，外部的
 * name/x/y 只用于判定候选形状，不进入结果。坏输入回 null，不抛错、不碰宿主对象。
 */
export function canonicalMarkerOf(input: unknown): WorldMarker | null {
  if (input === null || typeof input !== 'object') return null
  const raw = input as WorldMarkerInput
  const id: unknown = raw.id
  const kind: unknown = raw.kind
  const name: unknown = raw.name
  const x: unknown = raw.x
  const y: unknown = raw.y
  if (typeof id !== 'string' || typeof kind !== 'string' || typeof name !== 'string') return null
  if (typeof x !== 'number' || typeof y !== 'number') return null
  if (!Number.isFinite(x) || !Number.isFinite(y)) return null
  const canonical = markerById(id)
  if (!canonical || canonical.kind !== kind) return null
  return { ...canonical }
}

/**
 * 窄守门：只处理普通对象数组，逐条交给 canonicalMarkerOf；重复 id 只留首条；
 * 空数组与超过 MAX_MARKER_INPUT 的批量输入返回空表。
 */
export function sanitizeWorldMarkers(input: readonly WorldMarkerInput[]): WorldMarker[] {
  if (!Array.isArray(input) || input.length === 0 || input.length > MAX_MARKER_INPUT) return []
  const seen = new Set<string>()
  const out: WorldMarker[] = []
  for (const raw of input) {
    const m = canonicalMarkerOf(raw)
    if (!m || seen.has(m.id)) continue
    seen.add(m.id)
    out.push(m)
  }
  return out
}

/** 九域标记集合的 id 列表（顺序同 GATE_NODES），供图例/自检复用 */
export function provinceMarkerIds(): string[] {
  return provinceMarkers().map((m) => m.id)
}

/** 图上真有这个 id 吗？坏输入回 false，不抛错 */
export function hasWorldMarker(id: unknown): boolean {
  return markerById(id) !== null
}

/**
 * 派生文案 —— 下面三件都只把既有数据换成给玩家读的形状，不新造名字、不另抄常量：
 * 分组/名字走 WorldMarker，脚下带名走 provinceLoreAt，当前首领与倍率走 worldBossAt。
 * 色号是 demo 自创的图例配色（同 worldMap 的 NPC_COLOR / NODE_COLOR 口径）。
 */

/** 每类标记的图例色。demo 自创，只用于上色；分组与计数仍取真值 */
export const MARKER_KIND_COLOR: Readonly<Record<WorldMarkerKind, number>> = {
  province: 0x8fd3f4,
  gate: 0xe0a53c,
  boss: 0xd94f4f,
  port: 0x2f7f9e,
  landmark: 0xc8d47a,
}
Object.freeze(MARKER_KIND_COLOR)

export interface WorldMarkerLegendRow extends WorldLegendRow {
  color: number
  /** 图例一行：分组名 + 现算计数 */
  text: string
}

/** 图例行：逐类带色号与一句话；计数从当次标记现算，返回行是副本 */
export function worldMarkerLegendRows(): WorldMarkerLegendRow[] {
  return worldMarkerLegend().map((r) => ({
    ...r,
    color: MARKER_KIND_COLOR[r.kind],
    text: `${r.label} ${r.count}`,
  }))
}

/**
 * 标记说明行：`分组 · 名字`，图内的再附脚下带名，当前首领额外标注。
 * id 与 tick 的守门分别交给 markerById / worldBossAt / provinceLoreAt，这里不重复。
 */
export function markerCaption(id: unknown, tick: number): string {
  const m = markerById(id)
  if (!m) return ''
  const band = provinceLoreAt(m.x, m.y)
  let text = `${m.group} · ${m.name}${band ? `（${band.name}）` : ''}`
  const boss = worldBossAt(tick)
  if (m.kind === 'boss' && boss && boss.spawnId === m.id) text += ' · 此刻首领'
  return text
}

/** 角标一行：各类计数 + 当前首领名与倍率；不在窗口里说暂无。全部现算 */
export function worldMarkerBadgeLine(tick: number): string {
  const tally = worldMarkerLegend().map((r) => `${r.label} ${r.count}`).join(' · ')
  const boss = worldBossAt(tick)
  if (!boss) return `${tally} · 暂无首领`
  return `${tally} · 首领 ${boss.name} 血×${boss.hpMul} 经×${boss.expMul} 掉×${boss.dropRolls}`
}

/**
 * 不变量审计（纯）：对给定标记表与图例行逐项核对，返回可读问题清单，空 = 全绿。
 * 只吃现成的表，不碰宿主对象/原型链，也不做输入净化；坏数据由调用方构造，
 * 这里仅负责判定，便于在 node 下把每种破坏方式变成一条失败断言。
 */
export function auditMarkerTable(
  marks: readonly WorldMarker[],
  rows: readonly WorldLegendRow[],
): string[] {
  const issues: string[] = []
  // 1. id 全局唯一
  const seen = new Set<string>()
  for (const m of marks) {
    if (seen.has(m.id)) issues.push(`重复 id: ${m.id}`)
    seen.add(m.id)
  }
  // 2. 图例覆盖：五种 kind 都要有图例行，且至少有一个标记；陌生 kind 也要抓出
  for (const k of WORLD_MARKER_KINDS) {
    if (!rows.some((r) => r.kind === k)) issues.push(`缺图例行: ${k}`)
    if (!marks.some((m) => m.kind === k)) issues.push(`缺标记: ${k}`)
  }
  for (const r of rows) {
    if (!(WORLD_MARKER_KINDS as readonly string[]).includes(r.kind)) {
      issues.push(`陌生图例类: ${r.kind}`)
    }
  }
  // 3. 图例计数与标记表逐类相等
  for (const r of rows) {
    const actual = marks.filter((m) => m.kind === r.kind).length
    if (actual !== r.count) issues.push(`${r.kind} 计数不符: 图例 ${r.count} / 标记 ${actual}`)
  }
  // 4. 每条图例行的 label 都要与同类标记的分组同源（同种多行时逐行核，不能只看第一条）
  for (const r of rows) {
    for (const m of marks) {
      if (m.kind === r.kind && m.group !== r.label) {
        issues.push(`${m.id} 分组不符: ${m.group} / ${r.label}`)
      }
    }
  }
  return issues
}

/**
 * 说明行审计（纯）：每个标记的说明必须引用自身的分组与名字。
 * captionOf 由调用方注入（内建表走 markerCaption），便于单独喂坏文案。
 */
export function auditMarkerCaptions(
  marks: readonly WorldMarker[],
  captionOf: (id: string) => string,
): string[] {
  const issues: string[] = []
  for (const m of marks) {
    const cap = captionOf(m.id)
    if (!cap.startsWith(`${m.group} · ${m.name}`)) {
      issues.push(`${m.id} 说明未引用真名: ${cap}`)
    }
  }
  return issues
}

/**
 * canonical 漂移审计（纯）：逐条把标记与 markerById(id) 真表比对，返回可读清单。
 * 只吃现成的表，不做输入净化；伪名、伪坐标、伪分组、错 kind 与非真 id 都会被抓出。
 */
export function auditMarkerCanonical(marks: readonly WorldMarker[]): string[] {
  const issues: string[] = []
  for (const m of marks) {
    const canonical = markerById(m.id)
    if (!canonical) {
      issues.push(`${m.id} 非真 id`)
      continue
    }
    if (m.name !== canonical.name) issues.push(`${m.id} 名字漂移: ${m.name} / ${canonical.name}`)
    if (m.x !== canonical.x) issues.push(`${m.id} x 漂移: ${m.x} / ${canonical.x}`)
    if (m.y !== canonical.y) issues.push(`${m.id} y 漂移: ${m.y} / ${canonical.y}`)
    if (m.group !== canonical.group) issues.push(`${m.id} 分组漂移: ${m.group} / ${canonical.group}`)
    if (m.kind !== canonical.kind) issues.push(`${m.id} kind 漂移: ${m.kind} / ${canonical.kind}`)
  }
  return issues
}

/** 对内建标记表跑全部不变量审计；当前数据应返回空清单 */
export function auditWorldMarkers(): string[] {
  const marks = worldMarkers()
  return [
    ...auditMarkerTable(marks, worldMarkerLegend()),
    ...auditMarkerCaptions(marks, (id) => markerCaption(id, 0)),
    ...auditMarkerCanonical(marks),
  ]
}
