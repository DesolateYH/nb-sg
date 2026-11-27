import { Y_SCALE } from './project'

/**
 * 蓄气（castTime）的表现。
 *
 * 官方给阴阳士的每一条招式都写了「需要较长的蓄气时间」，仙术士寒冰刺也是 ——
 * 一共八条招要读 0.6 秒的条。而在这之前，**只有狂炎涌有蓄气表现**
 * （drawCastTelegraphs 里只处理了 ground_aoe 的落点预警圈），另外七条按下去
 * 之后画面上什么都不发生，0.6 秒后突然飞出一颗火球。
 *
 * 玩家那一侧读到的是「这个键有时不灵」；对手那一侧更糟 —— 一个法系正在
 * 蓄气是**最该被打断、最该躲开**的时刻，而它完全看不出来。
 *
 * 这一层给所有蓄气招补上两样：
 *   1. 脚下一圈**按进度合拢**的弧（只有本地玩家有进度，见下）
 *   2. 一圈**从外往里收**的光点。往里收才读作「聚气」，往外扩读作「爆开」
 *
 * 进度只有本地玩家算得出来：castRemain 是私有字段，远端只知道 anim === 'cast'。
 * 所以进度是 `number | null`，null 时退化成不带弧的聚气 —— 而不是假装是 0。
 *
 * 「画什么」是纯函数，能在 node 环境单测；「怎么画」在 Effects.ts 里。
 */

/** 光点起手时离施法者多远（世界 px）。收到 0 就是读条完成 */
export const CHARGE_R0 = 46

/** 一圈几个点 */
const CHARGE_N = 7

export interface ChargeMote {
  /** 相对施法者圆心的偏移。dy 已经压过 Y_SCALE，可以直接加到屏幕 y 上 */
  dx: number
  dy: number
  r: number
  alpha: number
}

/**
 * 读条进度 0..1。**算不出来时一律返回 null**，不猜。
 *
 * 两种算不出来：
 *   1. remain 为 null —— 远端玩家，castRemain 是私有字段
 *   2. total <= 0 —— 不知道这一招要读多久。看着不可能（不蓄气的招 remain
 *      本来就是 0），但 castSlot 是**纯客户端**的字段而 castRemain 走快照：
 *      重连之后会出现「快照说他在读条、本地不知道读的是哪一招」。
 *      那时候如果按 total=0 给 1，画出来是一圈满的弧 —— 等于告诉玩家
 *      「读完了」，而他其实还在读。宁可不画那根弧
 */
export function chargeProgress(remain: number | null, total: number): number | null {
  if (remain === null) return null
  if (!Number.isFinite(remain) || !Number.isFinite(total) || total <= 0) return null
  return Math.max(0, Math.min(1, 1 - remain / total))
}

/** 确定式伪随机，和 statusAura 同一套 —— 不建表也不用 Math.random */
function hash(i: number): number {
  const s = Math.sin(i * 78.233 + 12.9898) * 43758.5453
  return s - Math.floor(s)
}

/**
 * 某一刻的聚气光点。
 *
 * 有进度时半径按进度收拢；没有进度时（远端）按时间做一个 0.9 秒的循环
 * ——看起来仍然是在聚气，只是不告诉你还剩多久。那正是应有的信息量：
 * 对手读得出「他在蓄气」，读不出「还差多少」。
 */
export function chargeMotes(timeMs: number, progress: number | null): ChargeMote[] {
  // 坏时钟退化成 t=0 的定格；坏进度退化成「拿不到进度」的时间循环。
  // 两者都只落在表现层，不碰协议与权威状态。
  const t = Number.isFinite(timeMs) ? timeMs : 0
  const p = progress !== null && !Number.isFinite(progress) ? null : progress
  const out: ChargeMote[] = []
  for (let i = 0; i < CHARGE_N; i++) {
    const seed = hash(i + 1)
    // 每个点自带相位，不然七个点会像一个圆环整体在缩
    const k = p === null
      ? 1 - (((t / 900) + seed) % 1)
      : Math.max(0, Math.min(1, 1 - p + (seed - 0.5) * 0.18))
    const a = (Math.PI * 2 * i) / CHARGE_N + t / 500 + seed
    const rr = CHARGE_R0 * k
    out.push({
      dx: Math.cos(a) * rr,
      dy: Math.sin(a) * rr * Y_SCALE,
      r: 2.2 + (1 - k) * 2,
      // 越靠近中心越亮：读作「攒起来了」
      alpha: Math.max(0.15, Math.min(1, 0.35 + (1 - k) * 0.65)),
    })
  }
  return out
}
