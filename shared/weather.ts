import { TICK_RATE } from './constants'

/**
 * 天气。
 *
 * 昼夜那一轮之后，同一张图在不同时候看起来是两个地方。天气再加一维：
 * 同一个时刻也可能是两个样子。收益和昼夜一样便宜 —— 一层全屏的表现，
 * 不动任何一个物件的画法。
 *
 * **和天色一样不进协议。** 快照里本来就有 `tick`，两端从同一个 tick 算同一场
 * 天气，所以不存在「服务器在下雨、客户端是晴天」这种状态，也不用为它加字段。
 * 这是「属性从 level 现算」「路径不进协议」同一套论证的第三次应用。
 *
 * **纯表现，不进判定。** 雨不减速、雾不缩视野、沙不掉血。理由是这些都要
 * 服务端也认同一场天气才不会两端打架，而那意味着天气从「一层色罩」升级成
 * 「世界状态」—— 收益（几个百分点的数值波动）远配不上那个复杂度。
 * 客户端只做一件跟着天气走的事：雨天脚印褪得快（脚印本来就纯客户端）。
 */

export type WeatherId = 'clear' | 'rain' | 'fog' | 'dust'

/** 全部天气。轮换表按它取模，所以顺序即轮换顺序 */
export const WEATHER_IDS: WeatherId[] = ['clear', 'rain', 'fog', 'dust']

/**
 * 一场天气多长（秒）。
 *
 * 150 秒的位置：比一次「出门打一趟怪回来」（三五分钟）短，所以一趟里
 * 大概率会变一次天；又长到不会每半分钟换一次 —— 那样天气就成了闪烁的滤镜。
 * 昼夜是 480 秒一圈，两个周期不整除，所以「黄昏 + 雨」这种组合不会
 * 每次都在同一个时刻出现。
 */
export const WEATHER_SPELL_S = 150

/**
 * 轮换表。**晴占一半以上** —— 天天下雨的地方看着像另一个游戏，
 * 而且这张图的地面配色是照着晴天定的。
 * 表长 9，与 WEATHER_IDS 的长度 4 互质，读起来不成规律。
 */
const CYCLE: WeatherId[] = [
  'clear', 'rain', 'clear', 'fog', 'clear', 'dust', 'clear', 'rain', 'clear',
]

/**
 * 渐入渐出各占一场的多少。**必须有**：硬切的话画面会在某一帧突然多出一场雨，
 * 而玩家什么都没做 —— 那读起来是渲染出错，不是天变了。
 */
const RAMP = 0.22

/**
 * 雨势起落的平滑曲线（**demo 自创**，无官方数值出处）。五次 smootherstep，
 * 与 sky.ts 的 easeInOut 同一条曲线；shared 不依赖 client，故在此同源复制一份。
 *
 * 为什么不用线性包络：线性 ramp 在「起风的那一帧」和「满强度的那一帧」
 * 两个端点上变化速度是折的。雨丝密度、雾团浓度都跟着 strength 走，折角
 * 会让一场雨读起来像被人拨了一下开关，而不是慢慢下起来。两端导数为 0
 * 之后，雨是「渗出来」再「收住」的。
 *
 * 非有限值退化成端点：NaN 会把强度算成 NaN，之后每一根雨丝的坐标都是 NaN
 * （Graphics 不报错，只静默画出垃圾）；±Infinity 经夹位本就落在端点。
 */
export function rampEase(k: number): number {
  if (Number.isNaN(k)) return 0
  if (k === Infinity) return 1
  if (k === -Infinity) return 0
  const x = Math.min(1, Math.max(0, k))
  return x * x * x * (x * (x * 6 - 15) + 10)
}

export interface Weather {
  id: WeatherId
  /** 0..1。0 = 还没起来 / 已经过去，1 = 最浓 */
  strength: number
}

/** 晴天（强度恒为 0）的共享常量。weatherAt 每帧被多处调用，不再每次造新对象 */
export const CLEAR_WEATHER: Weather = { id: 'clear', strength: 0 }
Object.freeze(CLEAR_WEATHER)

/**
 * 这一刻是什么天气、多浓。
 *
 * 强度用梯形包络：前 RAMP 段涨、中间满、后 RAMP 段落。
 * 换场只发生在两边强度都是 0 的那一刻，由 tests/weather.test.ts 钉住。
 */
export function weatherAt(tick: number): Weather {
  // 非有限 tick 取模还是 NaN，查表拿到 undefined。tick 只增，但数字坏了
  // 也必须有确定的天气 —— 退化成晴天比把 undefined 漏进渲染层安全
  if (!Number.isFinite(tick)) return CLEAR_WEATHER
  const period = TICK_RATE * WEATHER_SPELL_S
  // tick 只增，但别让负数算出负强度
  const total = Math.floor(((tick % (period * CYCLE.length)) + period * CYCLE.length)
    % (period * CYCLE.length))
  const idx = Math.floor(total / period)
  const k = (total % period) / period
  const id = CYCLE[idx]
  if (id === 'clear') return CLEAR_WEATHER
  const strength = k < RAMP
    ? rampEase(k / RAMP)
    : k > 1 - RAMP
      ? rampEase((1 - k) / RAMP)
      : 1
  return { id, strength: Math.max(0, Math.min(1, strength)) }
}

const NAME: Record<WeatherId, string> = {
  clear: '晴',
  rain: '细雨',
  fog: '起雾',
  dust: '扬尘',
}

export function weatherName(id: WeatherId): string {
  // 原型链上的键（toString / __proto__ 等）是真值，?? 拦不住 —— 会把函数
  // 或对象当成名字返回。只认天气表里自己的键。
  return Object.prototype.hasOwnProperty.call(NAME, id) ? NAME[id] : NAME.clear
}
