/**
 * 地图批注 —— 世界地图上八处地标的文字标记：没走过写风闻，走过写传说全文。
 *
 * 为什么要做：地图上的地标现在只是一个点加名字，玩家不知道那是什么。批注层把
 * `landmarkLegend` 传说与 `landmarks` 坐标合起来，给每处一个「看得见内容」的标记：
 * 未踏勘时吊胃口（风闻），踏勘后兑现（全文）。坐标从 LANDMARKS 现算，不另开表，
 * 纯数据、不进协议、不进存档。
 *
 * ⚠ 批注的呈现规则是 demo 自创（官方无地图批注系统）。
 */
import { LANDMARKS, landmarkOf, landmarkPos } from './landmarks'
import { legendOf } from './landmarkLegend'

export interface MapAnnotation {
  id: string
  name: string
  x: number
  y: number
  text: string
  revealed: boolean
}

function seenSet(seen: unknown): Set<string> {
  const out = new Set<string>()
  if (!Array.isArray(seen)) return out
  const real = new Set<string>(LANDMARKS.map((l) => l.id))
  for (const id of seen) if (typeof id === 'string' && real.has(id)) out.add(id)
  return out
}

export function mapAnnotation(id: unknown, seen: unknown): MapAnnotation | null {
  if (typeof id !== 'string') return null
  const l = landmarkOf(id)
  if (!l) return null
  const p = landmarkPos(l)
  const legend = legendOf(id)
  const revealed = seenSet(seen).has(id)
  return {
    id,
    name: l.name,
    x: p.x,
    y: p.y,
    text: revealed ? (legend?.text ?? l.note) : (legend?.rumor ?? l.note),
    revealed,
  }
}

export function mapAnnotations(seen: unknown): MapAnnotation[] {
  return LANDMARKS.map((l) => mapAnnotation(l.id, seen)!)
}
