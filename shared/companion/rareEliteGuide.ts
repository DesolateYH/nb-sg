/**
 * 当前稀有精英的刷新点 id 与名字，复用 rareEliteAt。
 */
import { rareEliteAt } from '../rareElite'

export function rareEliteGuide(tick: unknown): { id: string; name: string } {
  if (typeof tick !== 'number' || !Number.isFinite(tick)) return { id: '', name: '' }
  const e = rareEliteAt(tick)
  return e ? { id: e.spawnId, name: e.name } : { id: '', name: '' }
}
