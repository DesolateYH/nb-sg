import type { Terrain } from './map'
import { zoneLevelBand } from './zoneEcology'

/**
 * 按玩家等级推荐该去哪一带。
 *
 * 四带有推荐等级带（zoneEcology），但玩家升到 6 级时不知道「我现在该往哪走」。
 * 这里从等级带反查：取第一个能容纳该等级的带，等级越高越往外。纯函数从
 * 既有等级带现算，改了带边界自动跟着变，不进协议也不进存档。
 *
 * ⚠ 反查规则 demo 自创（官方没有推荐地带系统）。
 */
const ORDER: Terrain[] = ['bamboo', 'creek', 'ruins', 'scree']

export function zoneForLevel(level: number): Terrain {
  if (!Number.isFinite(level) || !Number.isInteger(level) || level <= 0) return 'bamboo'
  for (const t of ORDER) {
    const band = zoneLevelBand(t)
    if (level >= band.min && level <= band.max) return t
  }
  return 'scree'
}
