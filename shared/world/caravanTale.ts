/**
 * 商队见闻 —— 跑商的人路过时讲的一段段故事，按 tick 在每带的两段间轮换。
 *
 * 为什么要做：`travelTale` 说「从 A 驿到 B 驿路上看见什么」，商队见闻说「押货的人在路上
 * 听来什么」——一个讲景，一个讲人。四带各两段，5 分钟换一段，两端从同一 tick 现算。
 * 纯叙事，不进协议、不进存档。
 *
 * ⚠ 周期与全部见闻是 demo 自创（官方无商队故事）。
 */
import type { RegionId } from './regions'

/** 每段见闻持续 300 秒 = 6000 tick。demo 自创 */
export const TALE_PERIOD = 6000

export interface CaravanTale {
  id: string
  band: RegionId
  text: string
}

export const TALES: readonly CaravanTale[] = [
  { id: 'ct-bamboo-1', band: 'bamboo', text: '押笋的商队说，幽篁里那株百年笋王，他们赶了三趟路也没遇上一回。' },
  { id: 'ct-bamboo-2', band: 'bamboo', text: '有个货郎跟我讲，竹海深处风过成浪，听久了像有人在很远的地方喊你。' },
  { id: 'ct-creek-1', band: 'creek', text: '筏帮的老把式说，潏水湾的水位年年变，唯独浅滩渡那处没淹过路。' },
  { id: 'ct-creek-2', band: 'creek', text: '溪谷夜里水声太响，商队扎营都挑离水远的坡上——不是怕吵，是怕听不见脚步。' },
  { id: 'ct-ruins-1', band: 'ruins', text: '跑古迹线的商队最爱讲断阙：半边塌了，剩下那半边的檐角总指着同一个方向。' },
  { id: 'ct-ruins-2', band: 'ruins', text: '有人在残碑林里抄了一夜的字，天亮只抄出一个「守」，说是底下有旧道。' },
  { id: 'ct-scree-1', band: 'scree', text: '矿徒说崩石原的石头会说话——那是风穿石缝的声，听久了真像有人应你。' },
  { id: 'ct-scree-2', band: 'scree', text: '六只守关精英贴壁站着，商队宁可绕远也不从它们跟前过，说是「不惹为妙」。' },
] as const

export function caravanTaleAt(tick: number, band: unknown): CaravanTale | null {
  if (!Number.isFinite(tick) || tick < 0 || !Number.isInteger(tick)) return null
  if (typeof band !== 'string') return null
  const rows = TALES.filter((t) => t.band === band)
  if (rows.length === 0) return null
  const idx = Math.floor(tick / TALE_PERIOD) % rows.length
  return { ...rows[idx] }
}

export function caravanTaleText(tick: number, band: unknown): string {
  return caravanTaleAt(tick, band)?.text ?? ''
}
