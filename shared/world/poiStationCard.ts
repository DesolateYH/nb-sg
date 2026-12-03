/**
 * 驿站卡片 —— 把一座驿站的几条既有读数拼成一张「站内看板」：在哪一带、车费、周边怪的强弱、
 * 周边构成、最近地标、踏勘状态。
 *
 * 为什么要做：驿站的读数散在 poiComposition / poiDangerLevel / poiLandmarkHint 与 WAYSTATIONS
 * 里，玩家站在驿站里时要的是一屏能看完的东西。这里只做拼装，不重算任何一条口径，
 * 每一行都直接取自对应模块。visited 来自存档，只认真驿站 id。纯派生，不进协议、不进存档。
 *
 * ⚠ 行的顺序与「中心村免费」等措辞是 demo 自创。
 */
import { WAYSTATIONS } from '../waystation'
import { regionAt } from './regions'
import { poiComposition } from './poiComposition'
import { poiDangerLevel } from './poiDangerLevel'
import { poiLandmarkHint } from './poiLandmarkHint'

export interface PoiStationCard {
  stationId: string
  stationName: string
  bandName: string
  fee: string
  visited: boolean
  status: string
  danger: string
  summary: string
  landmark: string
  /** 一屏看板的五行：标题、车费、危险度、周边构成、最近地标 */
  lines: string[]
}

/** 未知 / 非字符串驿站 id 返回 null */
export function poiStationCard(id: unknown, visited: readonly string[]): PoiStationCard | null {
  if (typeof id !== 'string') return null
  const w = WAYSTATIONS.find((x) => x.id === id)
  if (!w) return null
  const band = regionAt(w.x, w.y)
  const bandName = band ? band.name : ''
  const seen = Array.isArray(visited) && visited.some((v) => v === w.id)
  const fee = w.fee === 0 ? '中心村免费' : `车费 ${w.fee} 五铢`
  const status = seen ? '已踏勘' : '尚未踏勘'
  const danger = poiDangerLevel(w.id)!.text
  const summary = poiComposition(w.id)!.summary
  const landmark = poiLandmarkHint(w.id)?.line ?? ''
  return {
    stationId: w.id,
    stationName: w.name,
    bandName,
    fee,
    visited: seen,
    status,
    danger,
    summary,
    landmark,
    lines: [`${w.name}（${bandName}）`, fee, danger, summary, landmark],
  }
}
