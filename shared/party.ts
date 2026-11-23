/**
 * 组队。
 *
 * 这是个联机 demo，可两个人同时在线时**没有任何理由待在一起**：怪各打各的、
 * 经验各拿各的、掉落先到先得。唯一的互动是聊天气泡。组队给出第一个理由。
 *
 * 队伍**不进存档**。它由 `PlayerState.id` 组成，而 id 每次连接重新生成
 * （见 server/net.ts 的 join），所以断线重连必然要重新组——这是刻意的：
 * 存一份「上次的队友 id」在库里，重连后那些 id 早就不存在了。
 */

/** 一队最多几人。上限不卡的话分账的分母会无限大 */
export const PARTY_MAX = 4

/**
 * 队伍总收益的倍率。
 *
 * 1.3 的意思是：两个人一起打，总经验是单人的 1.3 倍，每人拿 65%。
 * 这个数**必须大于 1、小于人数**——大于 1 才有组队的理由，小于人数才不会
 * 让「拉满四个人挂机」变成最优解。
 *
 * ⚠ demo 自创。官方没有队伍经验公式的考据。
 */
export const PARTY_TOTAL_MUL = 1.3

/**
 * 分账的距离。超出这个范围的队友不算参战。
 *
 * 比怪的感知范围（200）宽得多、比半张图窄得多：一个人在村里挂机、一个人在
 * 外面刷，挂机那个不该跟着涨；但队友隔着一片竹林打同一群怪应该算。
 */
export const PARTY_SHARE_RANGE = 600

/**
 * 一份经验分给 n 个人，每人拿多少。
 *
 * n=1 时**原样返回**，不乘任何系数——组队这件事不该悄悄改掉单人的收益。
 * 取整：经验带小数会让升级门槛差一点点。
 */
export function partyShare(amount: number, n: number): number {
  if (!Number.isFinite(amount) || amount <= 0) return 0
  if (!Number.isFinite(n) || n < 1) return 0
  // 人数只认整数，与 partySharePreview 的 Math.floor 同口径：小数人数若直接
  // 进分母，预览说 2 人、结算却按 2.5 人算，数字对不上。单人那份也要取整，
  // 否则返回的带小数经验会破坏「经验是整数」的约定。
  const members = Math.floor(n)
  // 大金额乘以倍率会溢出成 Infinity，Math.round 原样放出去；grantExp 虽会
  // 拒掉非有限经验，但玩家会整场拿不到分账。坏数据当这一份没有。
  const share = members === 1 ? Math.round(amount) : Math.round((amount * PARTY_TOTAL_MUL) / members)
  return Number.isFinite(share) ? share : 0
}

/**
 * 组队页用的「分账预览」：把抽象的 1.3 倍换算成具体一句话 ——
 * 「2 人队每人多少、全队一共多少」。只解释规则，不改任何结算；
 * 每人所得直接调 partyShare，所以预览与真实分账永远一致。
 *
 * total 用 each×人数而不是 amount×倍率：整数取整后的零头也得如实呈现，
 * 四人队每人 33、全队 132 才是玩家真能拿到的数。
 */
export interface PartySharePreview {
  base: number
  members: number
  each: number
  total: number
  text: string
}

export function partySharePreview(amount: number, n: number): PartySharePreview {
  const members = Number.isFinite(n) ? Math.max(1, Math.floor(n)) : 1
  const each = partyShare(amount, members)
  const total = each * members
  // members 已经净化，base 却没有：坏金额会原样漏进返回对象，
  // 调用方拿它去算别的（或直接渲染）就会碰到 NaN / Infinity。
  // 与 partyShare 的口径一致：非有限与非正数按 0 处理
  const base = Number.isFinite(amount) && amount > 0 ? amount : 0
  return {
    base,
    members,
    each,
    total,
    text: `${members} 人队：每人 ${each}，全队共 ${total}`,
  }
}
