/**
 * 快照 self 其余子列的唯一净化口径。
 *
 * Connection 已经守住了 visited / inventory / stats / skillCds 是数组、
 * party / 邀请 id 是字符串、装备与战绩另有净化；但 exp / expNext / wuzhu /
 * attackCd / castRemain / skillCds 这几列此前原样上送：NaN 会把血条与经验条
 * 画成 NaN、非有限 CD 会在重放里毒掉下次出招，而 Reconciler 只能整单丢帧。
 * 这些字段都是服务端的账，坏值没有可恢复信息 —— 入口收敛回安全值比丢帧好。
 *
 * 唯一口径放在 shared/domain，存档恢复与网络入口共用，避免两处各写一遍。
 */

/** 有限、非负、安全整数范围内的数；坏值回退 fallback。 */
export function finiteNonNegative(v: unknown, fallback = 0): number {
  if (typeof v !== 'number' || !Number.isFinite(v) || v < 0) return fallback
  return Math.min(Number.MAX_SAFE_INTEGER, v)
}

/** 冷却数组上限：坏报文不该让客户端一次性建出上百万个槽位。 */
export const MAX_SKILL_CDS = 64

export interface SelfNumericColumns {
  exp: number
  /** 经验条分母，至少为 1 —— 0 会让进度变成 NaN/Infinity */
  expNext: number
  wuzhu: number
  attackCd: number
  castRemain: number
  skillCds: number[]
}

/**
 * 从不可信 self 对象里取出六个数值列。非对象按全坏处理；
 * 合法值逐位保留（含小数），坏项单独归零，不丢整帧。
 */
export function sanitizeSelfNumerics(raw: unknown): SelfNumericColumns {
  const self = raw !== null && typeof raw === 'object'
    ? raw as Record<string, unknown> : {}
  return {
    exp: finiteNonNegative(self.exp),
    expNext: Math.max(1, finiteNonNegative(self.expNext, 1)),
    wuzhu: finiteNonNegative(self.wuzhu),
    attackCd: finiteNonNegative(self.attackCd),
    castRemain: finiteNonNegative(self.castRemain),
    skillCds: Array.isArray(self.skillCds)
      ? self.skillCds.slice(0, MAX_SKILL_CDS).map((n) => finiteNonNegative(n)) : [],
  }
}
