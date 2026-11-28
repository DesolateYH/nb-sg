/**
 * NPC 歇脚处 —— 走累了去哪儿坐坐，站点从 WAYSTATIONS 守门。
 *
 * ⚠ 去处与说明 demo 自创。不进协议存档。
 */
import { WAYSTATIONS } from '../waystation'
import { NPC_PROFILES } from '../npc/npcIdentity'

const VALID = new Set<string>(WAYSTATIONS.map((w) => w.id))

export interface RestPlace {
  place: string
  text: string
}

export const REST_PLACES: Record<string, RestPlace[]> = {
  huolang: [
    { place: 'cun', text: '回摊后喝口水。' },
    { place: 'xigu1', text: '在渡口边歇脚。' },
  ],
  tiejiang: [
    { place: 'cun', text: '坐到炉边发呆。' },
    { place: 'guji1', text: '在崖下看矿。' },
  ],
  xuanshangpai: [
    { place: 'cun', text: '在告示牌下打盹。' },
    { place: 'guji3', text: '去碑林坐坐。' },
  ],
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const copy = (r: RestPlace): RestPlace => ({ ...r })
const rowsOf = (id: unknown): RestPlace[] => {
  if (!isNpc(id) || !REST_PLACES[id]) return []
  return REST_PLACES[id].filter((r) => VALID.has(r.place))
}

/** 歇脚处（深副本），未知给空 */
export function restOf(id: unknown): RestPlace[] {
  return rowsOf(id).map(copy)
}

/** 歇脚处 id 列表 */
export function restIds(id: unknown): string[] {
  return rowsOf(id).map((r) => r.place)
}

/** 歇脚处数 */
export function restCount(id: unknown): number {
  return rowsOf(id).length
}

/** 是否某人的歇脚处 */
export function isRestPlace(id: unknown, place: unknown): boolean {
  if (typeof place !== 'string') return false
  return restIds(id).includes(place)
}

/** 一行可读，未知给空串 */
export function restLine(id: unknown): string {
  return restOf(id).map((r) => r.text).join(' ')
}
