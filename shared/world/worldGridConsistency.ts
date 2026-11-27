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
  provinceAtCell,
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
