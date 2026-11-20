/**
 * 怪物**表现层**的纯数据守门与派生。node 可单测，不依赖 Phaser/DOM。
 *
 * shared/sim.ts 的 stepMob 早就在服务端挡过原型链脏 type（`MOBS['toString']`
 * 是真值函数，裸读会把 NaN 写进坐标）。但客户端画怪时仍是 `MOBS[net.type]`
 * 裸读：坏存档 / 旧快照把这种 type 送过来时，cfg.tint / cfg.shape 都是
 * undefined，怪要么凭空消失，要么把 NaN 喂给 Graphics。渲染层用这里同一口径。
 */

import { MOBS, SLAM_WINDUP_S, type MobConfig } from '../../shared/mobs'
import type { AnimName, MobType } from '../../shared/types'

/**
 * 未知怪种的兜底配置。**demo 自创的表现参数**，不是官方数据：
 * 只用来让画法拿到一组安全数值，不代表任何真实怪物。
 */
export const MOB_FALLBACK: MobConfig = {
  type: 'zhuyeqing',
  name: '未知',
  level: 0,
  maxHp: 0,
  atk: 0,
  speed: 0,
  exp: 0,
  senseRange: 0,
  attackRange: 0,
  attackCd: 0,
  tint: 0x9a9a9a,
  shape: 'snake',
  rw: 30,
  rh: 20,
  drops: [],
}

/**
 * 按 type 取渲染配置。合法怪种返回原对象（不拷贝，保持既有画法不变），
 * 原型链键 / 未知字符串 / 非字符串一律返回兜底。
 */
export function mobConfigOf(type: unknown): MobConfig {
  if (typeof type !== 'string' || !Object.prototype.hasOwnProperty.call(MOBS, type)) {
    return MOB_FALLBACK
  }
  const cfg: unknown = MOBS[type as MobType]
  return cfg && typeof cfg === 'object' ? cfg as MobConfig : MOB_FALLBACK
}

/** 朝向追向目标的速率（1/s）。**demo 自创的表现参数**，不改权威 facing */
export const FACING_RATE = 12

/**
 * 把当前朝向朝目标插值一小步，走**最短弧**。
 *
 * 快照的 facing 是服务端一步算出的绝对值；跨 ±π 时从 170° 翻到 -170°
 * 直接画会让怪瞬间掉头，读起来像卡帧。这里一帧只走一截，方向连续。
 *
 * 输出不归一化到 (-π, π]：跨 ±π 时保留累加后的数值，渲染层取 cos/sin
 * 结果一致，而连续的角度序列不会在下一帧反复跳变。
 */
export function lerpAngle(
  from: number, to: number, dtMs: number, rate: number = FACING_RATE,
): number {
  if (Number.isFinite(from) && Number.isFinite(to)) {
    const dt = Number.isFinite(dtMs) ? Math.max(0, dtMs) : 0
    const k = Number.isFinite(rate) && rate > 0
      ? Math.min(1, (dt / 1000) * rate)
      : 0
    // 取模两次把差值折进 (-2π, 2π)，再减 π 折进 [-π, π)
    const tau = Math.PI * 2
    const delta = ((to - from + Math.PI) % tau + tau) % tau - Math.PI
    return from + delta * k
  }
  // 一边坏就直接用另一边（立即对齐）；两边都坏才退到 0。
  if (Number.isFinite(from)) return from
  if (Number.isFinite(to)) return to
  return 0
}

/** 怪实际播的动作。比 AnimName 少一个 jump —— 怪不跳 */
export type MobAction = 'idle' | 'run' | 'attack' | 'cast' | 'dead'

/**
 * 从快照字段选出怪这一帧该播的动作。**优先级集中在这一处**：
 * 死亡 > 重击起手 > 出招 > 跑 > 待机。
 *
 * anim 与 windup 是两条独立字段：只信 anim 会出现「地上预警圈在收、
 * 怪却还在跑」的自相矛盾画面。非有限 windup 当作没在起手，
 * 不认识的 anim（含只属于玩家的 jump）退化成待机而不是把脏值传进画法。
 */
export function mobActionOf(src: {
  anim: AnimName | string
  dead: boolean
  windup: number
}): MobAction {
  if (src.dead) return 'dead'
  if (Number.isFinite(src.windup) && src.windup > 0) return 'cast'
  if (src.anim === 'attack' || src.anim === 'run' || src.anim === 'cast') return src.anim
  return 'idle'
}

/**
 * attack 保持的时长（毫秒）。**demo 自创的表现参数**：
 * 略长于一次挥击曲线（Actors.SWING_MS=300），让整段挥击都能播完；
 * 不改服务端 attackCd、命中判定或伤害。
 */
export const ATTACK_HOLD_MS = 320

export interface MobAttackHold {
  /** 这一帧真正拿去画的动作 */
  action: MobAction
  /** 是否是出招上升沿（调用方据此启动一次性挥击） */
  strike: boolean
  /** 新的保持截止时刻，下一帧原样传回来 */
  until: number
}

/**
 * 把一帧的 attack 保持成一个可见窗口，并给出一次性的 strike 触发。
 *
 * 服务端只在出招那个子步把 anim 设成 attack，下个子步就回 idle；
 * 快照比模拟慢时客户端根本看不到那一帧。保持一小段时间，动作才读得出。
 * 连续 attack 只算一次上升沿；起手 / 死亡立刻打断，不留僵尸攻击动作。
 */
export function attackHoldOf(
  action: MobAction, prev: MobAction, nowMs: number, until: number,
  holdMs: number = ATTACK_HOLD_MS,
): MobAttackHold {
  const now = Number.isFinite(nowMs) ? nowMs : 0
  const curr = Number.isFinite(until) ? until : 0
  const ms = Number.isFinite(holdMs) && holdMs > 0 ? holdMs : ATTACK_HOLD_MS

  if (action === 'attack' && prev !== 'attack') {
    return { action: 'attack', strike: true, until: now + ms }
  }
  if (action === 'attack') return { action, strike: false, until: curr }
  // 只有回到待机/跑动时才续上保持；起手与死亡优先，直接清掉
  if ((action === 'idle' || action === 'run') && now < curr) {
    return { action: 'attack', strike: false, until: curr }
  }
  return { action, strike: false, until: 0 }
}

/** 挥击峰值时身体沿朝向的前扑距离（像素）。**demo 自创的表现参数** */
export const MOB_LUNGE_PX = 9
/** 前扑时的轻微抬升（像素），让出招不是纯平移 */
const MOB_LUNGE_RISE = 2

/**
 * 把挥击进度变成身体的前扑量。怪的 drawMob 过去算了 swing 却没用，
 * 出招和待机画得一模一样 —— 这里让形体真的吃那个进度。
 * 只影响画面位移，碰撞半径与命中判定始终按 MOB_R。
 */
export function mobLungeOf(
  swing: number, anim: MobAction | string,
): { forward: number; rise: number } {
  if (anim !== 'attack' || !Number.isFinite(swing)) return { forward: 0, rise: 0 }
  const s = Math.max(0, Math.min(1, swing))
  return { forward: s * MOB_LUNGE_PX, rise: s * MOB_LUNGE_RISE }
}

/** 死亡消散的终点姿态。进度 0..1，0 = 活着，1 = 消散完 */
export interface DissolvePose {
  alpha: number
  scaleX: number
  scaleY: number
}

/**
 * 死亡消散参数。**demo 自创的表现参数**：
 * 普通怪的终点是既有 tween 原值（1.15 / 0.3 / alpha 0），不破坏既有画面；
 * 精英单独给一套更久、更扁的节奏 —— 守关精英的死法也该和普通怪不同。
 */
export function dissolveOf(progress: number, elite: boolean): DissolvePose {
  // 非有限进度退成「没开始消散」，有限值夹进 0..1；坏帧不能把尸体缩成负数
  const k = Number.isFinite(progress) ? Math.max(0, Math.min(1, progress)) : 0
  const round = (v: number) => Math.round(v * 1000) / 1000
  return {
    alpha: round(1 - k),
    scaleX: round(1 + k * (elite ? 0.3 : 0.15)),
    scaleY: round(1 - k * (elite ? 0.82 : 0.7)),
  }
}

/** 消散时长（毫秒）。普通怪保持既有 380ms；精英更慢 */
export function dissolveDurationMs(elite: boolean): number {
  return elite ? 520 : 380
}

/** 起手最深时的下蹲（像素）。**demo 自创的表现参数** */
export const MOB_CHARGE_CROUCH_PX = 5
/** 起手抖动的最大幅度（像素），小幅高频才像憋着劲 */
const MOB_CHARGE_TREMOR_PX = 2

export interface ChargePose {
  /** 起手进度 0..1，0 = 没在起手 */
  charge: number
  /** 身体下移量（像素），屏幕 y 向下为正 */
  crouch: number
  /** 身体左右抖动（像素） */
  tremor: number
}

/**
 * 从重击起手的剩余秒数现算身体姿态。此前起手只有地上红圈在收，
 * 怪自己站着不动 —— 威胁全靠附加图形。这里让身体跟着下蹲、发抖。
 *
 * 时基是毫秒时间戳；抖动频率 demo 自创，不进协议、不改伤害与预警圈。
 */
export function chargePoseOf(
  windup: number, total: number = SLAM_WINDUP_S, timeMs: number = 0,
): ChargePose {
  const left = Number.isFinite(windup) ? Math.max(0, windup) : 0
  const span = Number.isFinite(total) && total > 0 ? total : SLAM_WINDUP_S
  const charge = Math.min(1, left / span)
  const t = Number.isFinite(timeMs) ? timeMs : 0
  return {
    charge,
    crouch: charge * MOB_CHARGE_CROUCH_PX,
    // charge=0 时显式给 0，避免 0 × 负数得到 -0（-0 在断言/序列化里很扎眼）
    tremor: charge === 0 ? 0 : charge * Math.sin(t * 0.06) * MOB_CHARGE_TREMOR_PX,
  }
}

/** 受击峰值时身体后仰的距离（像素）。**demo 自创的表现参数** */
export const MOB_HIT_LEAN_PX = 6
/** 受击时身体的轻微抬升（像素） */
const MOB_HIT_LIFT_PX = 2

/**
 * 从受击闪白强度派生身体后仰。闪白与击退硬直共用「刚被打到」这个时间窗，
 * 不必往协议里加字段；纯表现，不改命中判定与击退速度。
 */
export function hitReactionOf(
  flash: number,
): { lean: number; lift: number } {
  const f = Number.isFinite(flash) ? Math.max(0, Math.min(1, flash)) : 0
  return { lean: f * MOB_HIT_LEAN_PX, lift: f * MOB_HIT_LIFT_PX }
}

/**
 * 怪跑动落脚时要不要扬土、扬几团、各偏多少。**demo 自创的表现参数**：
 * 普通怪一团居中，精英体型大一档所以左右各一团。
 * ActorAnim.sample 早已吐 footfall，但此前只有玩家接了它 —— 怪跑起来
 * 脚下一尘不染，和同屏玩家的动作重量对不上。
 */
export function mobFootDustOf(
  anim: MobAction | string, footfall: boolean, elite: boolean, halfSpan: number,
): { emit: boolean; offsets: number[] } {
  if (anim !== 'run' || !footfall) return { emit: false, offsets: [] }
  const h = Number.isFinite(halfSpan) ? halfSpan : 0
  return { emit: true, offsets: elite ? [-h, h] : [0] }
}
