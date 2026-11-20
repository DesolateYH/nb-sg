/**
 * 打击感的纯数据层：震动强度、飘字样式、粒子散射、特效节奏。
 *
 * 这里所有数值都是 **demo 自创的表现参数**——《QQ三国》官方资料站只公布职业、
 * 招式、伤害与状态，从不公布「打中时镜头晃几毫秒」。画法在 Effects.ts /
 * GameScene.ts，本文件只算数据，可在 node 环境单测（测试环境没有 jsdom）。
 *
 * 设计约束：从既有表现里抽出来的函数在既有输入范围内**逐值保持旧手感**，
 * 新分级只加在原范围之外（例如重击阈值之上），不吃掉已经调好的手感。
 */

/** 命中 ≥ 这个数算「打实了」。原 GameScene 里写死的 25，级差无关 */
export const HEAVY_HIT_AMOUNT = 25

/** 默认轻震：原二值表现里的轻击档，逐值保留 */
export const LIGHT_SHAKE = Object.freeze({ durationMs: 90, intensity: 0.003 })
/** 阈值处的重震：原二值表现里的重击档，逐值保留 */
export const HEAVY_SHAKE = Object.freeze({ durationMs: 150, intensity: 0.006 })

/** 重击之上的分级上限：再大的数字也不把镜头晃成晕动症 */
const HEAVY_EXTRA_MS = 80
const HEAVY_EXTRA_INTENSITY = 0.003
const HEAVY_SATURATE_AT = 125

/** 一次屏幕震动：时长毫秒 + 相对位移幅度 */
export interface Shake {
  durationMs: number
  intensity: number
}

/**
 * 伤害是否算重击。**沿用旧的 `amount >= HEAVY_HIT_AMOUNT` 比较式本身**：
 * JS 的 `>=` 已经让 NaN 为假、+Infinity 为真、-Infinity 为假，与原实现逐值同义。
 * 不要再套 `Number.isFinite` 守门——那会把 +Infinity 从重震改成轻震，
 * 是评审抓到的真实行为回归。
 */
export function heavyHitOf(amount: number): boolean {
  return amount >= HEAVY_HIT_AMOUNT
}

/**
 * 受击 / 打中时的屏幕震动。
 *
 * <= 25 的既有区间逐值等于原来的二值表现；> 25 才按伤害分级，到 125 封顶。
 * 这样「低级普攻一记十几点」的手感一个字节没动，爆发技终于读得出分量。
 * +Infinity 走同一条封顶分支（不是退化成轻震），与旧比较式的重击判定一致。
 */
export function damageShakeFor(amount: number): Shake {
  if (!heavyHitOf(amount)) return { ...LIGHT_SHAKE }
  const extra = Math.min(1, Math.max(0, (amount - HEAVY_HIT_AMOUNT)
    / (HEAVY_SATURATE_AT - HEAVY_HIT_AMOUNT)))
  return {
    durationMs: HEAVY_SHAKE.durationMs + extra * HEAVY_EXTRA_MS,
    intensity: HEAVY_SHAKE.intensity + extra * HEAVY_EXTRA_INTENSITY,
  }
}
