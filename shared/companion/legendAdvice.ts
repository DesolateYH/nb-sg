/**
 * 地标传说标题与解锁状态，复用 landmarkLegend。
 */
import { legendOf, legendUnlocked } from '../world/landmarkLegend'

export function legendAdvice(id: unknown, seen: unknown) {
  const l = legendOf(id)
  if (!l) return { title: '', text: '', unlocked: false }
  return { title: l.title, text: l.text, unlocked: legendUnlocked(seen, id) }
}
