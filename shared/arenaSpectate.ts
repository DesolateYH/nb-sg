/**
 * 竞技场观战 —— 席位容量、资格与默认跟随目标。
 *
 * 纯数据：不碰房间/网络，复用现有房间视图即可接入（见 DEFERRED.md 里
 * 「真观战频道需要新协议」那条）。⚠ 席位数值 **demo 自创**。
 */

/** 每名参赛者带来的观战席位数。demo 自创 */
export const SPECTATE_SLOTS_PER_PLAYER = 2

/** 单场观战席位上限。demo 自创 */
export const MAX_SPECTATORS = 8

/** 房间大小 → 可容纳的观战人数；非有限/非正数按 0（+∞ 视为满上限） */
export function spectateCapacity(roomSize: number): number {
  if (Number.isNaN(roomSize) || roomSize <= 0) return 0
  const n = roomSize === Infinity ? Infinity : Math.floor(roomSize)
  return Math.min(MAX_SPECTATORS, n * SPECTATE_SLOTS_PER_PLAYER)
}

/** 某 id 是否在参赛名单里 */
export function isParticipant(id: unknown, playerIds: readonly string[] | null | undefined): boolean {
  if (typeof id !== 'string' || !Array.isArray(playerIds)) return false
  return playerIds.includes(id)
}

/**
 * 能否观战：id 合法、不是参赛者、还没在观战名单里、且有空位。
 * 观战名单非法时按空名单处理。
 */
export function canSpectate(
  spectatorId: unknown,
  playerIds: readonly string[] | null | undefined,
  spectators: readonly string[] | null | undefined,
  capacity: number,
): boolean {
  if (typeof spectatorId !== 'string' || spectatorId.length === 0) return false
  if (isParticipant(spectatorId, playerIds)) return false
  if (!Number.isFinite(capacity) || capacity <= 0) return false
  const list = Array.isArray(spectators) ? spectators : []
  if (list.includes(spectatorId)) return false
  return list.length < capacity
}

export interface SpecPlayer {
  id: string
  rating: number
}

/**
 * 新观众默认跟随谁：积分最高的参赛者，同分按 id 字典序取小。
 * 非有限积分当最低；空池返回 null。
 */
export function followTarget(players: readonly SpecPlayer[] | null | undefined): string | null {
  if (!Array.isArray(players) || players.length === 0) return null
  let best: string | null = null
  let bestRating = -Infinity
  for (const x of players) {
    if (!x || typeof x !== 'object' || typeof x.id !== 'string') continue
    const rating = Number.isFinite(x.rating) ? x.rating : -Infinity
    if (rating > bestRating || (rating === bestRating && (best === null || x.id < best))) {
      best = x.id
      bestRating = rating
    }
  }
  return best
}
