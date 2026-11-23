/**
 * 社交身份：从玩家已有的数值派生出「江湖称号」「声望」「师徒资格」。
 *
 * 全部纯函数，两端可共用；不进协议、不进存档。
 * ⚠ 分段门槛全是 demo 自创——官方没有称号/声望表的考据。
 */

/**
 * 江湖称号的四段门槛（等级）。demo 自创：1 / 5 / 15 / 25 对应 README 里的
 * 「5 级第一次学到新招、15/25 级招式学满」那几个自然节点，称号只是把它们读出来。
 */
const TITLE_TIERS = [
  { level: 1, name: '初入江湖' },
  { level: 5, name: '小有名气' },
  { level: 15, name: '一方豪杰' },
  { level: 25, name: '名震巴郡' },
] as const

/** 等级 → 称号。非有限 / 负数 / 非整数一律当新手段；正无穷取最高称号 */
export function standingTitle(level: number): string {
  // Infinity 视为「超过最高段」，取最高称号；NaN / 负数 / 小数归最低段
  if (level === Infinity) return TITLE_TIERS[TITLE_TIERS.length - 1].name
  // 小数一律当 1 级：不让 5.9 因为 floor 成 5 就跳到第二档
  if (!Number.isFinite(level) || level < 1 || !Number.isInteger(level)) return TITLE_TIERS[0].name
  const lv = level
  let name: string = TITLE_TIERS[0].name
  for (const t of TITLE_TIERS) {
    if (lv >= t.level) name = t.name
    else break
  }
  return name
}

/**
 * 距下一称号还差几级，供人物页「再升 N 级得「X」」那种提示。
 * 已到最高称号 / 非有限 / 负数返回 null；小数取下整再算。
 */
export function standingProgress(level: number): { name: string; levels: number } | null {
  if (!Number.isFinite(level) || level < 1) return null
  const lv = Math.floor(level)
  for (const t of TITLE_TIERS) {
    if (t.level > lv) return { name: t.name, levels: t.level - lv }
  }
  return null
}

/** 师徒资格门槛。⚠ demo 自创：10 级可拜师、20 级可收徒 */
const MENTOR_BECOME_DISCIPLE = 10
const MENTOR_TAKE_DISCIPLE = 20

/**
 * 按等级给出师徒资格一行文案。纯派生，不进协议/存档。
 * 非有限与负/小数等级按最低档处理；Infinity 视为满级、可收徒。
 */
export function mentorTier(level: number): string {
  // 正无穷视为满级、可收徒（与 standingTitle 同口径）；其余非整数/负数归最低档
  if (level === Infinity) return '可拜师收徒'
  const n = Number.isInteger(level) && level >= 0 ? level : 0
  if (n >= MENTOR_TAKE_DISCIPLE) return '可拜师收徒'
  if (n >= MENTOR_BECOME_DISCIPLE) return '可拜师'
  return '尚不可拜师收徒'
}
