/**
 * 九域格栅四表一致性审计与规范域名。
 *
 * 大世界有四处各自维护「哪一个域在 3×3 格栅的哪一格」：
 *   - worldBounds.PROVINCE_GRID / provinceAtCell（坐标层，存域 id）
 *   - provinces.PROVINCES / provinceAtGrid（定义层，存域 id + 展示名）
 *   - gateNetwork.GATE_NODES / gateNodeName（关隘图层，存节点 id）
 *   - borderSegments.PROVINCES（边界线层，存格 + 展示名）
 * 四表分开维护就可能在某格悄悄分叉；本模块逐格把四张表拉到一起核对，
 * 对不上就点名到「第几格 / 哪张表 / 期望什么 / 实际是什么」。
 *
 * 展示名还有一处历史分歧：tianqiong 在定义层叫「天穹」，气候/势力/山脉表却叫
 * 「凌霄 / 凌霄宗 / 凌霄脊」。本模块以 provinces 表为唯一权威产出**规范名**，
 * 并把已知别名收敛回同一个域 id；**不修改任何源表**，只产出规范名与报告。
 *
 * 全部是纯数据派生，不进协议、不进存档、不新增 id union（复用 worldBounds 的
 * ProvinceId 与 gateNetwork 的 GateNode，二者字面量集合相同）。
 */
import {
  ALL_PROVINCES,
  provinceAtCell,
  provinceCell,
  type ProvinceId,
} from './worldBounds'
import {
  provinceAtGrid,
  provinceOf,
  PROVINCES as DEFINED_PROVINCES,
} from './provinces'
import {
  GATE_NODES,
  gateNodeName,
} from './gateNetwork'
import {
  PROVINCES as BORDER_PROVINCES,
} from './borderSegments'
import { climateOf } from './worldWeather'
import { territoryFactionOf } from './factionTerritory'
import { mountainRangeOf } from './mountainRanges'

/**
 * 已知展示名别名 → 规范域 id。只登记「同一处域被叫了不同的名字」的分歧，
 * 不登记两个不同域共用一名。取自气候 / 势力 / 山脉表的既有读数，在此收口。
 */
export const PROVINCE_NAME_ALIASES: Readonly<Record<string, ProvinceId>> = Object.freeze({
  '凌霄': 'tianqiong',
  '凌霄宗': 'tianqiong',
  '凌霄脊': 'tianqiong',
})

/**
 * 把不受信任的读数收窄成域 id：规范 id、规范展示名、已知别名都认；
 * 原型链键 / 未知名 / 非字符串返回 null。
 */
export function resolveProvinceId(raw: unknown): ProvinceId | null {
  if (typeof raw !== 'string') return null
  if (Object.prototype.hasOwnProperty.call(PROVINCE_NAME_ALIASES, raw)) {
    return PROVINCE_NAME_ALIASES[raw]
  }
  if (provinceOf(raw)) return raw as ProvinceId
  for (const p of DEFINED_PROVINCES) {
    if (p.name === raw) return p.id as ProvinceId
  }
  return null
}

/** 规范展示名：以 provinces 表为唯一权威，别名与展示名都收敛到它。 */
export function canonicalProvinceName(raw: unknown): string {
  const id = resolveProvinceId(raw)
  return id ? (provinceOf(id)?.name ?? '') : ''
}

/** 一格在四张表里的原始读数。null 表示该表在这一格没有对应项。 */
export interface GridCellSources {
  row: number
  col: number
  worldBounds: ProvinceId | null
  provinces: ProvinceId | null
  gateNetwork: ProvinceId | null
  borderSegments: string | null
}

/** 单格审计结果：四张表各自的展示名、规范名、是否一致、逐条分歧。 */
export interface GridConsistencyCell extends GridCellSources {
  canonical: string
  names: {
    worldBounds: string
    provinces: string
    gateNetwork: string
    borderSegments: string
  }
  consistent: boolean
  mismatch: string[]
}

export interface GridConsistencyReport {
  ok: boolean
  cells: GridConsistencyCell[]
  mismatch: string[]
}

/** 从四张真表读一格。row/col 必须是 0..2 的整数，否则整格返回 null。 */
export function gridCellSources(row: number, col: number): GridCellSources | null {
  if (!Number.isInteger(row) || !Number.isInteger(col)) return null
  if (row < 0 || row > 2 || col < 0 || col > 2) return null
  return {
    row, col,
    worldBounds: provinceAtCell(col, row),
    provinces: provinceAtGrid(row, col)?.id ?? null,
    gateNetwork: GATE_NODES[row * 3 + col] ?? null,
    borderSegments: BORDER_PROVINCES[row * 3 + col]?.name ?? null,
  }
}

/** 九格的真实读数，行优先（row*3+col）。 */
export function realGridCells(): GridCellSources[] {
  const out: GridCellSources[] = []
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 3; col++) {
      out.push(gridCellSources(row, col)!)
    }
  }
  return out
}

/**
 * 逐格核对任意一批读数。每一格的「规范名」锚定在 provinces 表的同坐标格上，
 * 不跟着被审的四张表漂移 —— 这样哪张表被改坏都能被独立点名。
 */
export function auditGridCells(cells: readonly GridCellSources[]): GridConsistencyReport {
  const mismatch: string[] = []
  const out: GridConsistencyCell[] = []
  for (const cell of cells) {
    // 坏格（null / 非对象 / 坐标非法）不能让整次审计抛错中断；点名后跳过。
    if (!cell || typeof cell !== 'object'
      || !Number.isInteger(cell.row) || !Number.isInteger(cell.col)
      || cell.row < 0 || cell.row > 2 || cell.col < 0 || cell.col > 2) {
      mismatch.push('cell: invalid grid coordinates')
      continue
    }
    const anchor = provinceAtGrid(cell.row, cell.col)
    const canonical = anchor ? (provinceOf(anchor.id)?.name ?? '') : ''
    const names = {
      worldBounds: canonicalProvinceName(cell.worldBounds),
      provinces: canonicalProvinceName(cell.provinces),
      gateNetwork: gateNodeName(cell.gateNetwork),
      borderSegments: cell.borderSegments ?? '',
    }
    const cellMismatch: string[] = []
    for (const key of ['worldBounds', 'provinces', 'gateNetwork', 'borderSegments'] as const) {
      if (names[key] !== canonical) {
        cellMismatch.push(`r${cell.row}c${cell.col}.${key}: expected ${canonical} got ${names[key]}`)
      }
    }
    mismatch.push(...cellMismatch)
    out.push({ ...cell, canonical, names, consistent: cellMismatch.length === 0, mismatch: cellMismatch })
  }
  return { ok: mismatch.length === 0, cells: out, mismatch }
}

/** 真表的一致性报告：九格全对才 ok。 */
export function gridConsistency(): GridConsistencyReport {
  return auditGridCells(realGridCells())
}

// ---------- 与既有数据集成：展示名分歧报告 ----------

/** 一处真表读数：来源名 + 原文 + 是否等于规范名。 */
export interface NameVariant {
  source: string
  name: string
  canonical: boolean
}

/** 从七处真表现取一个域的所有名字，顺序固定便于逐字比对。坏 id 返回空数组。 */
export function nameSourcesOf(id: unknown): NameVariant[] {
  const pid = typeof id === 'string' ? resolveProvinceId(id) : null
  if (!pid) return []
  const cell = provinceCell(pid)
  if (!cell) return []
  const i = cell.row * 3 + cell.col
  const canonical = canonicalProvinceName(pid)
  const pairs: ReadonlyArray<readonly [string, string]> = [
    ['worldBounds', canonicalProvinceName(provinceAtCell(cell.col, cell.row))],
    ['provinces', canonicalProvinceName(provinceOf(pid)?.id)],
    ['gateNetwork', gateNodeName(GATE_NODES[i])],
    ['borderSegments', BORDER_PROVINCES[i]?.name ?? ''],
    ['worldWeather', climateOf(pid)?.name ?? ''],
    ['factionTerritory', territoryFactionOf(pid)?.name ?? ''],
    ['mountainRanges', mountainRangeOf(pid)?.name ?? ''],
  ]
  return pairs.map(([source, name]) => ({ source, name, canonical: name !== '' && name === canonical }))
}

/**
 * 只列出「能收敛回本域、但写法不是规范名」的别名。地貌/势力/山脉那种本来就是
 * 另一个概念的名字不会被误报；真正分叉的 tianqiong 三处凌霄才会被点出来。
 */
export function divergentNamesOf(id: unknown): string[] {
  const pid = typeof id === 'string' ? resolveProvinceId(id) : null
  if (!pid) return []
  const canonical = canonicalProvinceName(pid)
  const out: string[] = []
  for (const v of nameSourcesOf(pid)) {
    if (v.name === '' || v.name === canonical) continue
    if (resolveProvinceId(v.name) !== pid) continue
    if (!out.includes(v.name)) out.push(v.name)
  }
  return out
}

export interface NameDivergenceRow {
  province: ProvinceId
  canonical: string
  variants: NameVariant[]
  divergentNames: string[]
  divergent: boolean
}

export interface NameDivergenceReport {
  ok: boolean
  rows: NameDivergenceRow[]
  divergentProvinces: ProvinceId[]
}

/**
 * 九域展示名分歧报告：逐域现取七处读数，只把能收敛回本域的异名记为分歧。
 * 报告只读、不改任何源表；规范名单独由 canonicalProvinceName 产出。
 */
export function nameDivergenceReport(): NameDivergenceReport {
  const rows: NameDivergenceRow[] = ALL_PROVINCES.map((pid) => {
    const divergentNames = divergentNamesOf(pid)
    return {
      province: pid,
      canonical: canonicalProvinceName(pid),
      variants: nameSourcesOf(pid),
      divergentNames,
      divergent: divergentNames.length > 0,
    }
  })
  const divergentProvinces = rows.filter((r) => r.divergent).map((r) => r.province)
  return { ok: divergentProvinces.length === 0, rows, divergentProvinces }
}

// ---------- 派生 / 呈现 ----------

/** 一行审计摘要：一致报格数，不一致报分歧处数，都不谎报干净。 */
export function gridConsistencyText(report: GridConsistencyReport): string {
  const clean = report.cells.filter((c) => c.consistent).length
  return report.ok
    ? `九域格栅四表一致：${clean}/${report.cells.length} 格`
    : `九域格栅四表不一致：${report.mismatch.length} 处分歧，${clean}/${report.cells.length} 格干净`
}

/** 单格文案：一致给一句结论，分歧把逐条差异拼进去供日志定位。 */
export function gridCellText(cell: GridConsistencyCell): string {
  const head = `r${cell.row}c${cell.col} · ${cell.canonical || '未知域'}`
  return cell.consistent ? `${head} · 四表一致` : `${head} · ${cell.mismatch.join('；')}`
}

/** 玩家侧域名：别名收敛到规范名，认不出给「未知域」而不是半截空串。 */
export function provinceDisplayName(raw: unknown): string {
  return canonicalProvinceName(raw) || '未知域'
}

/** 分歧摘要：规范名在左、异名在右；无分歧给一句明确的话。 */
export function nameDivergenceText(report: NameDivergenceReport): string {
  if (report.ok) return '九域展示名一致'
  const parts = report.rows
    .filter((r) => r.divergent)
    .map((r) => `${r.canonical} ← ${r.divergentNames.join('、')}`)
  return `域名分歧：${parts.join('；')}`
}

export interface NameLegendRow {
  province: ProvinceId
  name: string
  divergent: boolean
  text: string
}

/** 九域图例行：正常域只写规范名，分歧域在括号里列出异名。 */
export function nameLegendRows(report: NameDivergenceReport): NameLegendRow[] {
  return report.rows.map((r) => ({
    province: r.province,
    name: r.canonical,
    divergent: r.divergent,
    text: r.divergent ? `${r.canonical}（另有 ${r.divergentNames.join('、')}）` : r.canonical,
  }))
}

// ---------- 不变量审计 / falsifier 加固 ----------

/**
 * 别名表体检：每个别名都要非空、指向真域、且确实与规范名写法不同。
 * 只遍历自有键，传给它的外部对象即使带原型链也不会被算进别名数量。
 */
export function aliasAudit(aliases: Readonly<Record<string, string>>): string[] {
  if (!aliases || typeof aliases !== 'object') return ['alias table: not an object']
  const problems: string[] = []
  // 任何域的规范名 / 域 id 都不能当别名键：alias 判定跑在 id 判定之前，
  // 一个「东莱 → tianqiong」的键会把东莱这个名字整体劫持到天穹域。
  const reserved = new Set<string>()
  for (const p of DEFINED_PROVINCES) {
    reserved.add(p.id)
    reserved.add(p.name)
  }
  for (const key of Object.keys(aliases)) {
    if (!key) { problems.push('alias: empty key'); continue }
    if (reserved.has(key)) { problems.push(`alias: ${key} equals canonical`); continue }
    const target = aliases[key]
    if (typeof target !== 'string' || !provinceOf(target)) {
      problems.push(`alias: ${key} -> ${String(target)} unknown target`)
      continue
    }
    const canonical = provinceOf(target)!.name
    if (!canonical) problems.push(`alias: ${key} empty canonical`)
    if (key === canonical) problems.push(`alias: ${key} equals canonical`)
  }
  return problems
}

export interface WorldGridAudit {
  ok: boolean
  cells: number
  gridOk: boolean
  canonicalCount: number
  aliasCount: number
  aliasProblems: string[]
  /** 已知且已收敛的分歧域数量：如实报告，不算审计失败 */
  divergenceCount: number
  divergentProvinces: ProvinceId[]
  deterministic: boolean
}

/**
 * 整个一致性子系统的体检：格栅四表、规范名覆盖、别名表完整性、确定性。
 * 分歧域是「已处理的事实」而不是失败 —— 失败只在结构本身坏了（表被改坏、
 * 别名指向假域、结果不可复现）时才置位。纯读取，不改任何源表。
 */
export function auditWorldGridConsistency(
  snapshot: () => string = () => JSON.stringify({
    grid: gridConsistency(), divergence: nameDivergenceReport(),
  }),
): WorldGridAudit {
  const grid = gridConsistency()
  const divergence = nameDivergenceReport()
  const aliasProblems = aliasAudit(PROVINCE_NAME_ALIASES)
  const canonicalCount = ALL_PROVINCES.filter((id) => canonicalProvinceName(id) !== '').length
  // 必须真算两次：拿同一份已算好的对象跟自己比是恒真的，点不出结果漂移。
  const deterministic = snapshot() === snapshot()
  return {
    ok: grid.ok && canonicalCount === ALL_PROVINCES.length
      && aliasProblems.length === 0 && deterministic
      && Object.isFrozen(PROVINCE_NAME_ALIASES),
    cells: grid.cells.length,
    gridOk: grid.ok,
    canonicalCount,
    aliasCount: Object.keys(PROVINCE_NAME_ALIASES).length,
    aliasProblems,
    divergenceCount: divergence.divergentProvinces.length,
    divergentProvinces: divergence.divergentProvinces,
    deterministic,
  }
}
