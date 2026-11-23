import { DAY_LENGTH_S, TICK_RATE } from '../../shared/constants'

/**
 * 昼夜。
 *
 * 巴郡东郊到现在只有一个时刻：正午。地面、光照方向、每个物件的明暗都是按
 * 「日头在左上」画死的，一局游戏从头到尾一个样。加一圈昼夜，同一张图在不同
 * 时候看起来就是两个地方——这是本系列里性价比最高的一笔：一层全屏色罩，
 * 不动任何一个物件的画法。
 *
 * **天色不进协议。** 快照里本来就有 `tick`，两端从同一个 tick 算同一个时刻，
 * 和「属性从 level 现算」「路径不进协议」是同一套论证。也因此不存在
 * 「服务器天黑了客户端还是白天」这种状态。
 *
 * 光照方向一个字都不改。`render/light.ts` 那条「光来自屏幕左上」的约定是
 * 全渲染层的锚点，按时间转光向等于把每个物件的明暗都重算一遍——
 * 那是另一个量级的改动，收益却只在「影子朝向对不对」这一件事上。
 */

/** 天色关键帧。t 是一天里的位置，0 = 开服那一刻 */
interface SkyStop {
  t: number
  color: number
  alpha: number
}

/**
 * **t=0 必须是白天。** 从半夜开局的话，新玩家第一眼看到的是一片黑，
 * 而他还没见过这张图正常的样子。
 *
 * 夜里偏冷、黄昏偏暖：两段用同一个色的话，一整圈下来只剩明暗一维，
 * 读起来是「有人在调亮度」而不是「天色在变」。
 */
const STOPS: SkyStop[] = [
  { t: 0.00, color: 0xffe9c0, alpha: 0.00 },  // 白昼：不上色
  { t: 0.38, color: 0xffd79a, alpha: 0.04 },
  { t: 0.50, color: 0xff8f42, alpha: 0.24 },  // 黄昏：暖橙
  { t: 0.62, color: 0x27356a, alpha: 0.40 },
  { t: 0.84, color: 0x18224a, alpha: 0.46 },  // 深夜：冷蓝。**封顶 0.46**——
  // 再浓一点竹叶青（暗绿）就和草地糊在一起了，夜里最需要看清的正是脚边有没有怪
  { t: 0.94, color: 0x6d5a92, alpha: 0.20 },  // 拂晓：偏紫
  { t: 1.00, color: 0xffe9c0, alpha: 0.00 },  // 与 t=0 同值，首尾才接得上
]

/** 从服务器 tick 算一天里的位置，0..1 */
export function dayTimeOf(tick: number): number {
  if (!Number.isFinite(tick)) return 0
  const period = TICK_RATE * DAY_LENGTH_S
  const t = (tick % period) / period
  return t < 0 ? t + 1 : t
}

/**
 * 五次平滑（smootherstep）。**demo 自创的插值曲线**，无官方数值出处。
 *
 * 为什么不用线性插值：每段天色是线性走的，可在两个关键帧相接的那一帧，
 * 变化速度会突然从「快」折到「慢」（或反过来）。玩家不一定说得出哪里不对，
 * 但会读成「天色顿了一下」。smootherstep 的两端导数都是 0，接缝处自然接上；
 * 代价是每段中间变得稍快，总时长不变。
 *
 * 非有限值按端点退化：NaN 会把整段色罩算成 NaN（→ 黑），±Infinity 经夹位后
 * 本就落在端点，这里显式写出来是为了让调用方不必记这条。
 */
export function easeInOut(k: number): number {
  if (Number.isNaN(k)) return 0
  if (k === Infinity) return 1
  if (k === -Infinity) return 0
  const x = Math.min(1, Math.max(0, k))
  return x * x * x * (x * (x * 6 - 15) + 10)
}

function lerpColor(a: number, b: number, k: number): number {
  const ch = (c: number, sh: number): number => (c >> sh) & 0xff
  const mix = (sh: number): number => Math.round(ch(a, sh) + (ch(b, sh) - ch(a, sh)) * k)
  return (mix(16) << 16) | (mix(8) << 8) | mix(0)
}

/** 这一刻该盖一层什么色、多浓 */
export function skyOf(t: number): { color: number; alpha: number } {
  if (!Number.isFinite(t)) return skyOf(0)
  const x = Math.max(0, Math.min(1, t))
  for (let i = 1; i < STOPS.length; i++) {
    const a = STOPS[i - 1]
    const b = STOPS[i]
    if (x > b.t) continue
    const k = b.t === a.t ? 0 : easeInOut((x - a.t) / (b.t - a.t))
    return { color: lerpColor(a.color, b.color, k), alpha: a.alpha + (b.alpha - a.alpha) * k }
  }
  const last = STOPS[STOPS.length - 1]
  return { color: last.color, alpha: last.alpha }
}

export type DayPhase = '白昼' | '黄昏' | '夜' | '拂晓'

/** 这一刻叫什么。边界与 STOPS 大致对齐，但**不必精确** —— 它只用来播报 */
export function dayPhase(t: number): DayPhase {
  // 与 dayTimeOf/skyOf 同一套兜底：非有限时刻退化成正午那一段。
  // 不兜的话 NaN/Infinity 三个比较全 false，会一路漏到「拂晓」——
  // 播报一句「东边泛白」而画面停在正午，玩家根本对不上。
  if (!Number.isFinite(t)) return dayPhase(0)
  if (t < 0.42) return '白昼'
  if (t < 0.60) return '黄昏'
  if (t < 0.90) return '夜'
  return '拂晓'
}

/**
 * 跨段播报。**第一次不报**：进游戏就弹一句「天黑了」很突兀——玩家还没见过
 * 天亮的样子，那句话对他没有信息量。与 ZoneWatch 的第一次**要**报正好相反，
 * 因为地带名是「你现在在哪」，而天色是「刚刚变了」。
 */
export class DayWatch {
  private last: DayPhase | null = null

  step(t: number): DayPhase | null {
    const now = dayPhase(t)
    const prev = this.last
    this.last = now
    if (prev === null || prev === now) return null
    return now
  }
}

/** 播报文案。一句就够，说清「现在是什么时候」 */
export const PHASE_TEXT: Record<DayPhase, string> = {
  白昼: '天亮了',
  黄昏: '日头偏西，天色转暗',
  夜: '天黑了 —— 灯火处看得清些',
  拂晓: '东边泛白，天要亮了',
}
