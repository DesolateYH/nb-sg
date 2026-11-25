/**
 * 九域势力呈现层 —— 把领地读数翻成旗号、色号、图例与争端文案。
 * 纯派生：不存状态，归属/加成/普查/争端一律回既有模块现算；不进协议、不进存档。
 *
 * ⚠ 文案格式是 run5 蓝图下的 demo 自创内容。
 */
import { ALL_PROVINCES, type ProvinceId } from './worldBounds'
import {
  territoryFactionOf, territoryHoldAt, territoryBonusAt,
  territoryDisputeAt, type TerritoryDispute,
} from './factionTerritory'
import {
  factionTerritoryAtlas, factionHoldCensus,
} from './factionTerritoryIntegration'

/** 旗色；未知 id（含原型键）回退到 0 */
export function factionColorOf(id: string): number {
  const f = territoryFactionOf(id)
  return f && Number.isInteger(f.color) && f.color > 0 ? f.color : 0
}

/** 一面旗的文案：势力名 + 当前据守者 + 整数经验加成；坏输入给空串 */
export function factionBannerText(id: string, tick: number): string {
  const f = territoryFactionOf(id)
  const hold = territoryHoldAt(id, tick)
  const bonus = territoryBonusAt(id, tick)
  if (!f || !hold || !bonus) return ''
  return `${f.name} · ${territoryFactionOf(hold.holder)?.name ?? '无主'} 据守 · 经验 +${bonus.expPerMille}‰`
}

export interface FactionLegendRow {
  id: ProvinceId
  name: string
  color: number
  banner: string
  disputes: number
}

/** 九域势力图例：争端数从争端表现算，坏 tick 给空 */
export function factionLegendRows(tick: number): FactionLegendRow[] {
  const atlas = factionTerritoryAtlas(tick)
  if (atlas.length === 0) return []
  return ALL_PROVINCES.map((id) => ({
    id,
    name: territoryFactionOf(id)!.name,
    color: factionColorOf(id),
    banner: factionBannerText(id, tick),
    disputes: territoryDisputeAt(id, tick).length,
  }))
}

/** 总览标题直接复述归属普查行，不另算一份计数 */
export function factionHoldHeadline(tick: number): string {
  return factionHoldCensus(tick)?.text ?? ''
}

/** 争端文案；坏条目或不完整读数给空串 */
export function factionDisputeText(row: TerritoryDispute): string {
  if (!row || typeof row !== 'object') return ''
  const fields = [row.a, row.b, row.aHolder, row.bHolder, row.tension, row.remainS]
  if (!fields.every((v) => typeof v === 'string' ? v.length > 0 : Number.isFinite(v))) return ''
  return `${row.a} ↔ ${row.b} · ${row.aHolder} / ${row.bHolder} · 张力 ${row.tension} · ${row.remainS.toFixed(0)}s`
}
