/**
 * 帮会职位与权限矩阵（全新玩法的地基）。
 *
 * 全部纯数据 / 纯函数，两端可共用；不进协议、不进存档。
 * ⚠ 五个职位名取自市面 MMO 公会通行叫法，权力序与权限门槛全是 demo 自创
 *   ——官方《QQ三国》资料站没有帮会权限表的考据。
 */

/** 一个职位：id 用于数据，name 用于显示，power 越大权力越高 */
export interface GuildRank {
  id: string
  name: string
  power: number
}

/** 从高到低排列。帮主唯一，帮众是加入后的默认职位 */
export const GUILD_RANKS = [
  { id: 'leader', name: '帮主', power: 4 },
  { id: 'officer', name: '副帮主', power: 3 },
  { id: 'elder', name: '长老', power: 2 },
  { id: 'chief', name: '堂主', power: 1 },
  { id: 'member', name: '帮众', power: 0 },
] as const

// 建索引表，避免每次线性扫；用 hasOwnProperty 守门，不让 toString/__proto__ 这类
// 原型链键混进合法职位（它们取值是真值函数/对象，裸读会认成一个"职位"）。
const RANK_BY_ID: Record<string, GuildRank> = {}
for (const r of GUILD_RANKS) RANK_BY_ID[r.id] = r

/** 职位权力值。未知 / 非字符串 / 原型链键一律 -1（低于任何合法职位） */
export function rankPower(rank: string): number {
  if (typeof rank !== 'string') return -1
  if (!Object.prototype.hasOwnProperty.call(RANK_BY_ID, rank)) return -1
  return RANK_BY_ID[rank].power
}

/** 职位显示名。未知返回空串，让调用方一眼看出没认出来 */
export function rankName(rank: string): string {
  if (typeof rank !== 'string') return ''
  if (!Object.prototype.hasOwnProperty.call(RANK_BY_ID, rank)) return ''
  return RANK_BY_ID[rank].name
}

/** 七种可授权的动作。demo 自创的动作划分 */
export const GUILD_ACTIONS = [
  'invite', 'kick', 'announcement', 'funds', 'promote', 'task', 'skill',
] as const

export type GuildAction = (typeof GUILD_ACTIONS)[number]

/**
 * 每个动作要求的最低权力。⚠ demo 自创：
 * 堂主能拉人但踢不动人；长老能发任务；副帮主管资金/公告/升降职；
 * 「升帮会技能」是帮主专属，让帮主有不可替代的权柄。
 */
const ACTION_MIN_POWER: Record<GuildAction, number> = {
  invite: 1,
  kick: 2,
  announcement: 3,
  funds: 3,
  promote: 3,
  task: 2,
  skill: 4,
}

/** 动作门槛。未知 / 原型链键返回 Infinity——没有任何职位满足，天然拒绝 */
export function actionMinPower(action: string): number {
  if (typeof action !== 'string') return Infinity
  if (!Object.prototype.hasOwnProperty.call(ACTION_MIN_POWER, action)) return Infinity
  return ACTION_MIN_POWER[action as GuildAction]
}

/** 某职位能否做某动作。未知职位或未知动作都判否，绝不抛错 */
export function canPerform(rank: string, action: string): boolean {
  const power = rankPower(rank)
  if (power < 0) return false
  return power >= actionMinPower(action)
}

/**
 * 人事行为的「严格更高职位」判据：只有权力严格大于对方才能踢/升降对方。
 * 同级不能互相操作（副帮主踢不动副帮主），未知职位一律否。
 */
export function outranks(actorRank: string, targetRank: string): boolean {
  const a = rankPower(actorRank)
  const t = rankPower(targetRank)
  return a >= 0 && t >= 0 && a > t
}

/**
 * 该职位能授予的所有更低职位（升降职下拉框的来源）。
 * 帮主能授四档、副帮主能授三档、帮众无可授；未知职位空数组。
 */
export function ranksBelow(actorRank: string): string[] {
  const power = rankPower(actorRank)
  if (power < 0) return []
  return GUILD_RANKS.filter((r) => r.power >= 0 && r.power < power).map((r) => r.id)
}
