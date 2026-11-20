/**
 * 帮会等级 / 资金成长（纯数据，全新帮会玩法）。
 *
 * 两端可共用；不进协议、不进存档。资金只是「成长读数」的入参，
 * 真实的资金变动与持久化归服务端（见 DEFERRED.md）。
 * ⚠ 所有门槛、称号、容量都是 demo 自创——官方没有帮会成长表考据。
 */

/** 升到各级所需的累计帮会资金。⚠ demo 自创：0 / 2000 / 6000 / 15000 / 35000 */
export const GUILD_LEVEL_FUNDS = [0, 2000, 6000, 15000, 35000] as const

/** 各等级的成员容量上限。⚠ demo 自创：12 / 20 / 30 / 45 / 60 */
export const MEMBER_CAPACITY = [12, 20, 30, 45, 60] as const

/** 等级称号。⚠ demo 自创 */
const LEVEL_TITLES = ['草创', '兴旺', '鼎盛', '雄踞', '传奇'] as const

const TOP_LEVEL = GUILD_LEVEL_FUNDS.length

/** 累计资金 → 帮会等级。负数/NaN/负无穷落 1 级；正无穷视为满级 */
export function guildLevel(funds: number): number {
  if (funds === Infinity) return TOP_LEVEL
  if (!Number.isFinite(funds) || funds < 0) return 1
  let level = 1
  for (let i = 1; i < TOP_LEVEL; i++) {
    if (funds >= GUILD_LEVEL_FUNDS[i]) level = i + 1
  }
  return level
}

/** 等级 → 称号。坏等级给最低称号，正无穷给最高称号 */
export function guildLevelTitle(level: number): string {
  if (level === Infinity) return LEVEL_TITLES[TOP_LEVEL - 1]
  if (!Number.isInteger(level) || level < 1) return LEVEL_TITLES[0]
  return LEVEL_TITLES[Math.min(level, TOP_LEVEL) - 1]
}

export interface GuildLevelProgress {
  level: number
  nextLevel: number
  /** 本等级起点资金 */
  cur: number
  /** 距下一级还差多少资金 */
  need: number
  /** 0..1 的等级内进度，供进度条用 */
  ratio: number
}

/**
 * 等级进度预览。负资金夹到 0；NaN / 负无穷 / 满级返回 null；
 * 正无穷视为满级也返回 null（调用方据此显示「已满级」）。
 */
export function guildLevelProgress(funds: number): GuildLevelProgress | null {
  if (funds === Infinity) return null
  if (!Number.isFinite(funds)) return null
  const f = Math.max(0, funds)
  const level = guildLevel(f)
  if (level >= TOP_LEVEL) return null
  const cur = GUILD_LEVEL_FUNDS[level - 1]
  const next = GUILD_LEVEL_FUNDS[level]
  return {
    level,
    nextLevel: level + 1,
    cur,
    need: next - f,
    ratio: (f - cur) / (next - cur),
  }
}

/** 达到某级所需累计资金。超界夹到 1..满级，小数取下整，非负整数外退化最低档 */
export function fundsForLevel(level: number): number {
  if (level === Infinity) return GUILD_LEVEL_FUNDS[TOP_LEVEL - 1]
  if (!Number.isFinite(level)) return 0
  const i = Math.min(Math.max(Math.floor(level), 1), TOP_LEVEL)
  return GUILD_LEVEL_FUNDS[i - 1]
}

/** 等级 → 成员容量。仅正整数合法，其余给 0；正无穷给满级容量 */
export function memberCapacity(level: number): number {
  if (level === Infinity) return MEMBER_CAPACITY[TOP_LEVEL - 1]
  if (!Number.isInteger(level) || level < 1) return 0
  return MEMBER_CAPACITY[Math.min(level, TOP_LEVEL) - 1]
}
