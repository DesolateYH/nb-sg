/**
 * 帮会创建 / 加入资格（纯数据，全新帮会玩法）。
 *
 * 两端可共用；不进协议、不进存档。给客户端「为什么点不动」的可读原因，
 * 真正的权威校验仍归服务端（见 DEFERRED.md）。
 * ⚠ 门槛数值全是 demo 自创——官方《QQ三国》资料站没有帮会门槛考据。
 */

/** 创建帮会的最低等级。⚠ demo 自创：帮会是中后期玩法，20 级才开放 */
export const CREATE_MIN_LEVEL = 20

/** 加入帮会的最低等级。⚠ demo 自创：10 级就能进别人的帮蹭加成 */
export const JOIN_MIN_LEVEL = 10

/** 创建帮会消耗的五铢。⚠ demo 自创：5000，高于一趟悬赏，不至于随便建 */
export const CREATE_COST_WUZHU = 5000

export interface GuildCheckResult {
  ok: boolean
  /** 失败时给玩家看的中文原因；成功时为空串 */
  reason: string
}

/**
 * 创建资格。审查顺序刻意固定：先看「已在帮」，再看等级，最后看钱——
 * 玩家一眼知道下一步该做什么，而不是同时被报三个错。
 *
 * 等级只认安全整数（19.9 / NaN / Infinity 都拒绝），资金只认安全整数，
 * 避免逼近 MAX_SAFE_INTEGER 时丢精度导致「够了却判不够」。
 */
export function createGuildCheck(level: number, wuzhu: number, inGuild: boolean): GuildCheckResult {
  if (inGuild) return { ok: false, reason: '你已在帮会中，先退出当前帮会' }
  if (!Number.isSafeInteger(level) || level < CREATE_MIN_LEVEL) {
    return { ok: false, reason: `创建帮会需达到 ${CREATE_MIN_LEVEL} 级` }
  }
  if (!Number.isSafeInteger(wuzhu) || wuzhu < CREATE_COST_WUZHU) {
    return { ok: false, reason: `创建帮会需 ${CREATE_COST_WUZHU} 五铢` }
  }
  return { ok: true, reason: '' }
}

/** 加入资格：没在帮、等级够即可。等级坏值与负数一律拒绝 */
export function joinGuildCheck(level: number, inGuild: boolean): GuildCheckResult {
  if (inGuild) return { ok: false, reason: '你已在帮会中，先退出当前帮会' }
  if (!Number.isSafeInteger(level) || level < JOIN_MIN_LEVEL) {
    return { ok: false, reason: `加入帮会需达到 ${JOIN_MIN_LEVEL} 级` }
  }
  return { ok: true, reason: '' }
}

/** 创建按钮上的一行提示：能建就说能建，不能建就给出门槛 */
export function guildCreateHint(level: number, wuzhu: number, inGuild: boolean): string {
  const r = createGuildCheck(level, wuzhu, inGuild)
  return r.ok ? '可创建帮会' : r.reason
}

/** 加入按钮上的一行提示 */
export function guildJoinHint(level: number, inGuild: boolean): string {
  const r = joinGuildCheck(level, inGuild)
  return r.ok ? '可加入帮会' : r.reason
}
