/**
 * 当前等级可进的副本列表。复用 dungeonOf 的入口等级。
 */
import { DUNGEON_IDS, dungeonOf, type DungeonId } from '../dungeon'

export function dungeonAdvice(level: unknown): DungeonId[] {
  if (typeof level !== 'number' || !Number.isFinite(level) || level < 1) return []
  const lv = Math.floor(level)
  return DUNGEON_IDS.filter((id) => (dungeonOf(id)?.entryLevel ?? Infinity) <= lv)
}
