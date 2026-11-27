import { Y_SCALE } from './project'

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
/** 重击砸地圈心的旧强度，逐值保留 */
export const SLAM_SHAKE = Object.freeze({ durationMs: 220, intensity: 0.009 })

/** 重击之上的分级上限：再大的数字也不把镜头晃成晕动症 */
const HEAVY_EXTRA_MS = 80
const HEAVY_EXTRA_INTENSITY = 0.003
const HEAVY_SATURATE_AT = 125

/** 砸地擦边时的最低强度比例：圈边也该有地动感，只是比正中轻 */
const SLAM_EDGE_FLOOR = 0.6

/** 飘字字号：13px 起，每 12 点伤害涨 1px，19px 封顶，重击恒 21px */
export const DAMAGE_FONT_MIN = 13
export const DAMAGE_FONT_MAX = 19
export const HEAVY_FONT_SIZE = 21

/** 飘字左右散开的总宽度（demo 自创）：连击时数字不叠在一条竖线上 */
export const DRIFT_SPAN = 34

/** 命中火花射线抖动上限（demo 自创，等于原 Math.random()*0.5 的上界） */
export const HIT_SPARK_JITTER = 0.5

/** 升级金环层数（demo 自创的节奏参数，沿用旧实现的三层） */
export const LEVEL_UP_RINGS = 3
/** 死亡扬尘团数（沿用旧实现） */
export const DEATH_PUFF_DUST = 3
/** 重击掀起土块数（沿用旧实现） */
export const SLAM_CHUNKS = 14
/** 土块相对均分基准角的最大抖动（demo 自创，弧度） */
export const SLAM_CHUNK_ANGLE_JITTER = 0.18

/** 升级金环一层的节奏：延迟、上冲高度、扩张倍率、时长 */
export interface RingTiming {
  delayMs: number
  riseY: number
  scale: number
  durationMs: number
}

/** 死亡时一团扬尘的节奏：初始错位、错峰、扩张倍率、时长、向外/向上位移 */
export interface DustPuff {
  dx: number
  delayMs: number
  scale: number
  durationMs: number
  driftX: number
  riseY: number
}

/** 一次屏幕震动：时长毫秒 + 相对位移幅度 */
export interface Shake {
  durationMs: number
  intensity: number
}

/** 火星相对爆点的屏幕偏移。dy 已经压过 Y_SCALE */
export interface SparkPoint {
  dx: number
  dy: number
}

/** 火星扇形的方向参数。省略即整圈、朝右 */
export interface SparkOpts {
  spread?: number
  dir?: number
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

/**
 * 重击砸地的震动：在不在圈里 + 离圈心多近，一次算清。
 *
 * 成员判定沿用旧的 `dist <= radius + playerR`（含等号、NaN 为假、+Infinity 为假），
 * 所以「空砸时圈外的人不晃」这一条逐值不变。圈内则按深度分级：圈心仍是旧值
 * 220ms/0.009，擦边只给 60%——站在正中和擦着边读起来该是两种冲击。
 */
export function slamShakeFor(dist: number, radius: number, playerR: number): Shake | null {
  if (!(dist <= radius + playerR)) return null
  const edge = radius + playerR
  // edge<=0 只可能是 radius=playerR=0 且 dist=0（等号命中），按圈心处理。
  const k = edge > 0 ? Math.min(1, Math.max(0, 1 - dist / edge)) : 1
  const scale = SLAM_EDGE_FLOOR + (1 - SLAM_EDGE_FLOOR) * k
  return {
    durationMs: SLAM_SHAKE.durationMs * scale,
    intensity: SLAM_SHAKE.intensity * scale,
  }
}

/**
 * 伤害飘字字号。
 *
 * 普通伤害沿用旧的 `min(19, 13+floor(amount/12))` 逐值不变；重击恒 21px。
 * NaN 退化为最小字号——旧代码会把 NaN 拼进 `fontSize: 'NaNpx'`，Phaser 不报错，
 * 只是静默画不出字。+Infinity 的 `min(19, Infinity)` 本来就是 19，保持原样。
 */
export function damagePopFontSize(amount: number, heavy: boolean): number {
  if (heavy) return HEAVY_FONT_SIZE
  if (Number.isNaN(amount)) return DAMAGE_FONT_MIN
  return Math.min(DAMAGE_FONT_MAX, DAMAGE_FONT_MIN + Math.floor(amount / 12))
}

/** 确定式伪随机 0..1，和 castCharge / statusAura / eliteAura 同一套 */
function hash01(seed: number): number {
  const s = Math.sin(seed * 12.9898 + 78.233) * 43758.5453
  return s - Math.floor(s)
}

/**
 * 带有限乘积守门的 hash01。
 *
 * 关键：守的是「乘完的结果」而不是「入参大小」。种子只要让 `seed*12.9898`
 * 仍是有限数，就走和原 hash01 逐位相同的计算，既有手感一个字节不改；
 * 只有真的溢出（1e308 这类有限种子）才退回中性 0.5。
 * sin 放大与 s-floor(s) 两段也各复核一次，不让 NaN 流到画法里。
 */
function hash01Safe(seed: number): number {
  const x = seed * 12.9898 + 78.233
  if (!Number.isFinite(x)) return 0.5
  const s = Math.sin(x) * 43758.5453
  if (!Number.isFinite(s)) return 0.5
  const h = s - Math.floor(s)
  return Number.isFinite(h) && h >= 0 && h < 1 ? h : 0.5
}

/** 飘字种子里伤害的放大倍率（Effects.popDamage 的历史口径） */
const DRIFT_SEED_MUL = 131
/** 溢出时把伤害折回的量级：小到连击序号仍能改变散列（1 的增量不会淹进 ULP） */
const DRIFT_SEED_FOLD = 1e6

/**
 * popDamage 的飘字种子。
 *
 * 正常伤害逐值沿用 `amount*131 + seq`；极大伤害的 `amount*131` 会溢出成
 * Infinity，种子一塌，damagePopDrift 就只能回 0，连击数字全叠在一个点上。
 * 溢出时把 amount 折回安全量级再乘，保留不同伤害 / 不同连击序号的散列差异。
 */
export function safeDriftSeed(amount: number, seq: number): number {
  const s = Number.isFinite(seq) ? seq : 0
  if (!Number.isFinite(amount)) return s
  const scaled = amount * DRIFT_SEED_MUL
  if (Number.isFinite(scaled)) return scaled + s
  const folded = amount % DRIFT_SEED_FOLD
  return folded * DRIFT_SEED_MUL + s
}

/**
 * 飘字横向偏移（屏幕 px）。
 *
 * 原来是 `Math.random()`：散开看着随机，但同一场战斗两端不一致，而且连击时
 * 可能连着几次掷出相近的值（数字又叠在一起）。改成按种子确定式取值后，
 * 调用方用「伤害 + 连击序号」当种子：同样的输入永远散成同样的形状，
 * 相邻序号散得更均匀，也终于能在 node 里断言「确实分开了」。
 * 非有限种子退化为 0——不把 NaN 喂进 setPosition。
 */
export function damagePopDrift(seed: number): number {
  if (!Number.isFinite(seed)) return 0
  return (hash01Safe(seed) - 0.5) * DRIFT_SPAN
}

/**
 * 一撮火星的散射点（相对爆点的屏幕偏移）。
 *
 * 角度与半径沿用 Effects.sparks() 原来的公式逐值不变：`dir + spread*((i+0.5)/count - 0.5)`、
 * `dist*(0.55 + 0.45*((i*7)%5)/4)`，dy 仍乘 Y_SCALE（贴地的火花是椭圆不是正圆）。
 * 抽出来的价值是：非有限参数现在产出空数组而不是 NaN 坐标或 `count=Infinity` 的死循环。
 * 迭代次数用 `Math.ceil(count)` 对齐旧 `for (i=0; i<count; i++)`；角度除数**仍用原始
 * count**——评审抓到过用向上取整当除数的偏差（有限小数 count 时坐标会变）。
 * 负的有限 dist 照旧画出反向火花，不算坏参数。
 */
export function sparkScatter(count: number, dist: number, opts: SparkOpts = {}): SparkPoint[] {
  if (!Number.isFinite(count) || count <= 0) return []
  if (!Number.isFinite(dist)) return []
  const spread = opts.spread ?? Math.PI * 2
  const dir = opts.dir ?? 0
  if (!Number.isFinite(spread) || !Number.isFinite(dir)) return []
  const n = Math.ceil(count)
  const out: SparkPoint[] = []
  for (let i = 0; i < n; i++) {
    const a = dir + spread * ((i + 0.5) / count - 0.5)
    const r = dist * (0.55 + 0.45 * ((i * 7) % 5) / 4)
    out.push({ dx: Math.cos(a) * r, dy: Math.sin(a) * r * Y_SCALE })
  }
  return out
}

/**
 * 命中火花的射线角。
 *
 * 基础角 `(i/count)*2π` 与原式一致，抖动从 `Math.random()*0.5` 改为按种子确定式取值：
 * 同一发打中两端朝向一致，连打时换种子仍是不同的图。抖动区间仍是 [0, 0.5)，
 * 对重击 9 条 / 轻击 6 条（相邻基准间隔 > 0.7 弧度）不会打乱射线顺序。
 * 非有限参数返回空数组。
 */
export function hitSparkAngles(count: number, seed: number): number[] {
  if (!Number.isFinite(count) || count <= 0) return []
  if (!Number.isFinite(seed)) return []
  const n = Math.ceil(count)
  const out: number[] = []
  for (let i = 0; i < n; i++) {
    out.push((i / count) * Math.PI * 2 + hash01Safe(seed + i * 7.13) * HIT_SPARK_JITTER)
  }
  return out
}

/**
 * 升级金环第 i 层的节奏。
 *
 * 延迟、扩张倍率、时长沿用旧值（110ms 一档、2.1 倍、520ms），首层升幅也是旧的 58px。
 * 唯一的新东西是后面每层多升 10px：旧实现三层升幅相同，动画结束时叠在一个高度，
 * 「一层层涨上来」读起来像一摞环。拉开高度后才有向上的方向感。
 * 非有限层号退化为首层。
 */
export function levelUpRing(i: number): RingTiming {
  const idx = Number.isFinite(i) ? Math.max(0, Math.floor(i)) : 0
  return {
    delayMs: idx * 110,
    riseY: 58 + idx * 10,
    scale: 2.1,
    durationMs: 520,
  }
}

/**
 * 死亡扬尘第 i 团的节奏。
 *
 * 初始错位 `(i-1)*6`、错峰 `i*45`、扩张 2.4、时长 460 全沿用旧值。
 * 新加 driftX（两侧往外扇）与 riseY（往上飘）：旧实现三团土只在原地放大，
 * 像三块静止的烟饼；给一点位移才读作「扬起来的灰」。
 * 非有限层号退化为首团。
 */
export function deathPuffDust(i: number): DustPuff {
  const idx = Number.isFinite(i) ? Math.max(0, Math.floor(i)) : 0
  const side = idx - 1
  return {
    dx: side * 6,
    delayMs: idx * 45,
    scale: 2.4,
    durationMs: 460,
    driftX: side * 10,
    riseY: 3 + idx * 2,
  }
}

/**
 * 特效池能否再借一个对象。
 *
 * borrowText / borrowGraphics 原来各写一遍 `live >= cap` 拒绝：重复，而且
 * scene.data 被写坏（NaN/Infinity）时比较为假，会一路新建、冲破「同屏最多 N 个」
 * 的上界。抽成纯函数后，非有限读数一律拒绝借出；有限输入仍按 `live < cap` 判断
 * （负数 live 与旧式一致，视为还有余量）。
 */
export function canBorrowFx(live: number, cap: number): boolean {
  if (!Number.isFinite(live) || !Number.isFinite(cap)) return false
  return live < cap
}

/**
 * 重击掀起的土块落点（相对爆点的屏幕偏移）。
 *
 * 基准角 `(2πi)/count + 0.2`、落点半径 `radius*0.95`、dy 压 Y_SCALE 都沿用旧值；
 * 唯一的新东西是按种子的小幅角度抖动（±0.18 弧度）：旧实现每记重击都掀出
 * 一模一样的 14 块，连着几下会看出是复制粘贴。非有限参数返回空数组。
 */
export function slamChunks(count: number, radius: number, seed: number): SparkPoint[] {
  if (!Number.isFinite(count) || count <= 0) return []
  if (!Number.isFinite(radius) || !Number.isFinite(seed)) return []
  const n = Math.ceil(count)
  const out: SparkPoint[] = []
  for (let i = 0; i < n; i++) {
    const base = ((Math.PI * 2 * i) / count) + 0.2
    const a = base + (hash01Safe(seed + i * 3.7) - 0.5) * 2 * SLAM_CHUNK_ANGLE_JITTER
    const r = radius * 0.95
    out.push({ dx: Math.cos(a) * r, dy: Math.sin(a) * r * Y_SCALE })
  }
  return out
}
