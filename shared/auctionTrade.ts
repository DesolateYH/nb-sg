/**
 * 拍卖行出价规则（纯数据）。
 *
 * 纯函数，两端都能调；不进协议、不进存档。
 * ⚠ 加价阶梯、防狙击窗口与延时都是 demo 自创，官方考据文档没有拍卖行数据。
 */
const MAX = Number.MAX_SAFE_INTEGER

/** 按当前价分档的最小加价幅度（demo 自创）。 */
export const BID_STEPS: readonly { min: number; step: number }[] = [
  { min: 0, step: 5 },
  { min: 100, step: 10 },
  { min: 500, step: 25 },
  { min: 2000, step: 50 },
]

/** 末 30 秒内出价则把结束时间推迟 60 秒，抑制压秒狙击。 */
export const ANTI_SNIPE_WINDOW_MS = 30000
export const ANTI_SNIPE_EXTEND_MS = 60000

function isAmount(n: number): boolean {
  return typeof n === 'number' && Number.isSafeInteger(n) && n >= 0
}

/** 当前出价对应的加价幅度；非法金额返回 0（调用方据此拒绝继续加价）。 */
export function bidIncrement(currentBid: number): number {
  if (!isAmount(currentBid)) return 0
  let step = 0
  for (const tier of BID_STEPS) {
    if (currentBid >= tier.min) step = tier.step
  }
  return step
}

/** 下一口最低出价：无人出价时为起拍价，否则当前价 + 该档加价幅度。 */
export function minNextBid(currentBid: number, startingPrice: number): number {
  const start = isAmount(startingPrice) && startingPrice >= 1 ? startingPrice : 1
  if (!isAmount(currentBid) || currentBid < start) return start
  const next = currentBid + bidIncrement(currentBid)
  return Number.isSafeInteger(next) ? next : MAX
}

/** 出价是否合法：必须是整数且 >= 下一口最低价。 */
export function isValidBid(currentBid: number, myBid: number, startingPrice: number): boolean {
  if (!isAmount(myBid) || myBid < 1) return false
  return myBid >= minNextBid(currentBid, startingPrice)
}

/** 是否达到一口价（buy-now）。 */
export function isBuyout(myBid: number, buyoutPrice: number): boolean {
  if (!isAmount(myBid) || !isAmount(buyoutPrice) || buyoutPrice < 1) return false
  return myBid >= buyoutPrice
}

/**
 * 根据出价时刻决定是否延长截止时间。
 * 仅当出价落在 [endsAt - 30s, endsAt) 时延长 60s；非法时间戳原样返回。
 * 延长后若溢出安全整数则夹到 MAX_SAFE_INTEGER。
 */
export function extendOnLateBid(endsAt: number, bidAt: number): number {
  if (!Number.isSafeInteger(endsAt) || !Number.isSafeInteger(bidAt)) return endsAt
  if (bidAt < endsAt - ANTI_SNIPE_WINDOW_MS || bidAt >= endsAt) return endsAt
  const next = endsAt + ANTI_SNIPE_EXTEND_MS
  return Number.isSafeInteger(next) ? next : MAX
}
