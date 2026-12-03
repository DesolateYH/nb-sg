/**
 * 地标卡片 —— 把一处地标的几条既有读数拼成一张「地标看板」：在哪一带、说明、
 * 最近驿站与方位、周边构成、认得与否。
 *
 * 为什么要做：与 poiStationCard 对称。地标的读数散在 landmarks / landmarkAccess /
 * landmarkNearby 里，玩家站在地标前要的是一屏能看完的东西。这里只做拼装，不重算口径。
 * seen（已认地标）与 visited（已踏勘驿站，只影响通达行文案）都来自存档，只认真 id。
 * 纯派生，不进协议、不进存档。
 *
 * ⚠ 行的顺序与「已认得 / 尚未认得」措辞是 demo 自创。
 */
import { REGIONS } from './regions'
import { landmarkOf } from './landmarks'
import { landmarkAccess } from './landmarkAccess'
import { landmarkNearby } from './landmarkNearby'

export interface LandmarkCard {
  landmarkId: string
  name: string
  bandName: string
  note: string
  seen: boolean
  status: string
  /** 最近驿站的通达提示（landmarkAccess 的整句） */
  access: string
  stationId: string
  /** 周边构成一句话（landmarkNearby 的 summary） */
  nearby: string
  /** 一屏看板的四行：标题、说明、通达、周边 */
  lines: string[]
}

/** 未知 / 非字符串地标 id 返回 null */
export function landmarkCard(
  id: unknown,
  seen: readonly string[],
  visited: readonly string[] = [],
): LandmarkCard | null {
  if (typeof id !== 'string') return null
  const l = landmarkOf(id)
  if (!l) return null
  const access = landmarkAccess(l.id, visited)
  const nearby = landmarkNearby(l.id)
  if (!access || !nearby) return null
  const band = REGIONS.find((r) => r.id === l.band)
  const bandName = band ? band.name : ''
  const isSeen = Array.isArray(seen) && seen.some((v) => v === l.id)
  const status = isSeen ? '已认得' : '尚未认得'
  return {
    landmarkId: l.id,
    name: l.name,
    bandName,
    note: l.note,
    seen: isSeen,
    status,
    access: access.text,
    stationId: access.stationId,
    nearby: nearby.summary,
    lines: [`${l.name}（${bandName}）`, l.note, access.text, nearby.summary],
  }
}
