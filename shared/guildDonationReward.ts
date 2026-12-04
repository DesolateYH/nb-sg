/**
 * 帮会捐献里程碑奖励（纯数据，全新帮会玩法）。
 *
 * 按成员「累计捐献」达到门槛后，每个档位只发一次奖励（资金 + 个人贡献）。
 * 判定只看累计捐献与已领档位 id，两端可共用；不进协议、不进存档。
 * 已领记录由调用方持有（真实存库归服务端，见 DEFERRED.md）。
 * ⚠ 门槛与奖励全部是 demo 自创——官方无帮会捐献奖励考据。
 */

export interface DonationTier {
  id: string
  /** 累计捐献门槛（个人累计捐献次数所对应的贡献值） */
  need: number
  /** 领取时给帮会加的资金 */
  funds: number
  /** 领取时给本人加的贡献 */
  contribution: number
}

/** ⚠ demo 自创：三档，门槛与奖励随档位递增 */
export const DONATION_TIERS: DonationTier[] = [
  { id: 'd200', need: 200, funds: 300, contribution: 10 },
  { id: 'd1000', need: 1000, funds: 1000, contribution: 30 },
  { id: 'd5000', need: 5000, funds: 4000, contribution: 100 },
]

const TIER_BY_ID: Record<string, DonationTier> = {}
for (const t of DONATION_TIERS) TIER_BY_ID[t.id] = t

/**
 * 累计捐献净化：有限正数超过安全整数时钳到 MAX_SAFE_INTEGER（远超门槛应领全部档位）；
 * 小数、负数、NaN、无穷仍当 0。
 */
function cleanTotal(v: number): number {
  if (Number.isFinite(v) && v > Number.MAX_SAFE_INTEGER) return Number.MAX_SAFE_INTEGER
  return Number.isSafeInteger(v) && v > 0 ? v : 0
}

/** 已领列表净化：非数组当空；只保留已知档位 id（丢掉未知串与原型链键） */
function claimedSet(list: unknown): Set<string> {
  const got = new Set<string>()
  if (!Array.isArray(list)) return got
  for (const x of list) {
    if (typeof x === 'string' && Object.prototype.hasOwnProperty.call(TIER_BY_ID, x)) got.add(x)
  }
  return got
}

/** 已达门槛但尚未领取的档位，按门槛升序 */
export function pendingDonationRewards(total: number, claimed: unknown): DonationTier[] {
  const n = cleanTotal(total)
  const got = claimedSet(claimed)
  return DONATION_TIERS.filter((t) => t.need <= n && !got.has(t.id))
}

export interface DonationClaim {
  /** 本次新领到的档位 id，按门槛升序 */
  ids: string[]
  /** 本次新增的资金与贡献合计 */
  funds: number
  contribution: number
  /** 领取后的完整已领列表（已知 id，按档位顺序） */
  claimed: string[]
}

/**
 * 一次性领取所有已达门槛的档位。幂等：已领过的档位不会再发。
 * 没有可领时 ids 为空、资金与贡献为 0。
 */
export function claimDonationRewards(total: number, claimed: unknown): DonationClaim {
  const n = cleanTotal(total)
  const got = claimedSet(claimed)
  const ids: string[] = []
  let funds = 0
  let contribution = 0
  for (const t of DONATION_TIERS) {
    if (t.need <= n && !got.has(t.id)) {
      ids.push(t.id)
      funds += t.funds
      contribution += t.contribution
      got.add(t.id)
    }
  }
  const all = DONATION_TIERS.filter((t) => got.has(t.id)).map((t) => t.id)
  return { ids, funds, contribution, claimed: all }
}
