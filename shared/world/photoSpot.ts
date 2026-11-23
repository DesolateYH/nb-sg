/**
 * 打卡相册 —— 每处地标是一个打卡点，按姿势与题词生成一张「到此一游」的记录。
 *
 * 为什么要做：地标与传说让玩家认得一个地方，打卡层给「我来过」一个可收藏的形式。
 * 题词把地点、时辰、天气与等级拼成一句带画面的话，同一个地点在不同时候拍到的题词
 * 不同——这是纯文案玩法，不需要截图、不进协议、不进存档，客户端拿快照里的 tick
 * 现算时辰天气即可。输入的 seen 列表与探索进度同一口径。
 *
 * ⚠ 姿势名与题词模板是 demo 自创（官方无拍照系统）。
 */
import { LANDMARKS } from './landmarks'
import { placeNameOf } from './lore'

export const PHOTO_POSES: readonly string[] = ['远眺', '凭栏', '执剑', '背手', '指路', '静立', '蹲身', '仰望'] as const

export interface PhotoSpot {
  id: string
  name: string
  pose: string
  /** 题词里那句地景 */
  scene: string
}

const SPOTS: readonly PhotoSpot[] = LANDMARKS.map((l, i) => ({
  id: l.id,
  name: l.name,
  pose: PHOTO_POSES[i % PHOTO_POSES.length],
  scene: l.note,
}))

const BY_ID = new Map<string, PhotoSpot>(SPOTS.map((s) => [s.id, s]))
const REAL = new Set<string>(LANDMARKS.map((l) => l.id))

export function photoSpotOf(id: unknown): PhotoSpot | null {
  if (typeof id !== 'string') return null
  return BY_ID.get(id) ?? null
}

export function photoAlbum(seen: unknown): PhotoSpot[] {
  const set = new Set<string>()
  if (Array.isArray(seen)) for (const id of seen) if (typeof id === 'string' && REAL.has(id)) set.add(id)
  return SPOTS.filter((s) => set.has(s.id)).map((s) => ({ ...s }))
}

const WEATHER_WORD: Record<string, string> = {
  clear: '晴', rain: '细雨', fog: '起雾', dust: '扬尘',
}

function bandOf(id: string): string {
  const l = LANDMARKS.find((x) => x.id === id)
  return l ? placeNameOf(l.band) : ''
}

/** 题词：地点 + 天气 + 时辰 + 地景 + 等级。坏输入都退化成占位，不抛错 */
export function composeCaption(
  id: unknown, shichen: unknown, weather: unknown, level: number,
): string {
  if (typeof id !== 'string' || !REAL.has(id)) return ''
  const spot = BY_ID.get(id)!
  const hour = typeof shichen === 'string' && shichen.length > 0 ? shichen : '某时'
  const w = typeof weather === 'string' && Object.prototype.hasOwnProperty.call(WEATHER_WORD, weather)
    ? WEATHER_WORD[weather] : '晴'
  const lv = Number.isFinite(level) && level > 0 ? Math.floor(level) : 1
  const place = bandOf(id) || '此间'
  return `${place}·${spot.name}，${hour}${w}时分留影（Lv.${lv}）。`
}
