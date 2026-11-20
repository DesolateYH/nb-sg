import type Phaser from 'phaser'
import { ringAt, type Terrain } from '../../shared/map'
import type { Weather } from '../../shared/weather'
import { screenY, Y_SCALE } from './project'

/**
 * 空气层：飘尘 / 落叶 / 云影。
 *
 * 为什么需要：在这之前**整幅画面除了角色什么都不动**。地面、竹子、水、房子
 * 全是烤进贴图的一张静态图。站着不动时画面是完全静止的，这一点比任何单个
 * 物件的精细度都更影响「这是不是一个活的场景」。
 *
 * 两样东西，成本都很低：
 *
 *   1. **云影**。几块大而淡的暗斑缓慢横过地面。这是最省的一笔——它同时给了
 *      「天上有云」「有风」「地面很大」三条信息，而只是几十个 fillEllipse。
 *      压在地面之上、角色之下（也压在技能预警圈之下，那些圈要保持清晰）。
 *   2. **飘物**。竹林里是打旋的落叶，溪谷带是被风吹起的沙尘，古迹带是浮尘。
 *      按所在环取形取色，位置绕摄像机做环形回绕，所以永远只有屏幕附近那些
 *      在算。画在角色**之上**——它们是飘在镜头与地面之间的。
 *
 * 风是全局的，见 windAt()。以后草叶、旗子、水面要摆动的话都该问它，
 * 各处自己写一个 sin 的话摆动方向会互相矛盾。
 */

/** 风的基准方向（世界坐标，指向风吹去的方向）与强度 */
const WIND_BASE_X = 1
const WIND_BASE_Y = 0.32
/** 基准风速，世界像素/秒 */
const WIND_SPEED = 26
/** 阵风的周期，秒。两个不互质的周期叠加，读起来不像一个正弦 */
const GUST_A = 7.3
const GUST_B = 17.1

export interface Wind {
  x: number
  y: number
  /** 强度倍数，约 0.55..1.45。旗子、草叶的摆幅按它缩放 */
  gust: number
}

/**
 * t 秒时的风。**全局唯一的风**——任何要随风摆动的东西都问它。
 *
 * 阵风用两个不互质周期的正弦叠加。单个正弦的话摆动是可数的节拍，
 * 一眼看得出是程序生成的。
 */
export function windAt(t: number): Wind {
  if (!Number.isFinite(t)) return windAt(0)
  const gust = 1 + 0.3 * Math.sin((t / GUST_A) * Math.PI * 2)
    + 0.15 * Math.sin((t / GUST_B) * Math.PI * 2 + 1.7)
  return { x: WIND_BASE_X * WIND_SPEED, y: WIND_BASE_Y * WIND_SPEED, gust }
}

/**
 * 把 v 回绕到以 c 为中心、宽 span 的区间内。
 *
 * 飘物只在摄像机附近存在：飘出视野一侧就从另一侧回来。这样固定的粒子数
 * 就能铺满任意大的地图，而且**永远只有屏幕附近那些在算**。
 *
 * 必须是「减去整数个 span」而不是「取模再加」：后者在 v 远离 c 很多时
 * （刚传送 / 刚重连）要循环很多次，而这个是 O(1)。
 */
export function wrapAround(v: number, c: number, span: number): number {
  // span 为 0 时 d/half 是 Infinity，Math.round(Infinity)*0 是 NaN，
  // 一个 NaN 坐标会让整层粒子静默消失（fillEllipse 不报错，只是画不出来）
  if (!(span > 0)) return v
  return v - Math.round((v - c) / span) * span
}

/**
 * 云影浓度倍率。**demo 自创数值**，无官方出处。
 *
 * 为什么阴天要把云影淡掉：晴天时天上那几块云在地面投下清楚的暗斑，
 * 这是「天上有云、有风」的线索；可一旦下起雨，整片天已经是均匀的低云，
 * 再画几块边界清楚的暗斑就成了「阴天里还有几块特殊的阴影」——反而是
 * 渲染错误的观感。雨最大时收到 0.25，雾 0.4，扬尘 0.7，晴天原样。
 *
 * 非有限强度与未知天气退化成晴天（1），不把 NaN 浓送进 Graphics。
 */
export function cloudOpacity(w: Weather | null | undefined): number {
  if (!w || typeof w !== 'object' || !Number.isFinite(w.strength)) return 1
  const s = Math.min(1, Math.max(0, w.strength))
  if (w.id === 'rain') return 1 - 0.75 * s
  if (w.id === 'fog') return 1 - 0.6 * s
  if (w.id === 'dust') return 1 - 0.3 * s
  return 1
}

interface Mote {
  x: number
  y: number
  /** 离地高度，像素。浮尘飘在空中，落叶接近地面 */
  z: number
  /** 自旋相位 */
  spin: number
  /** 尺寸 */
  r: number
  /** 随风程度 0..1：越大越被风推着走 */
  drag: number
  seed: number
}

/** 飘物数量（基准视口 1280×720 下）。铺满 1.6 屏所以不用很多；再多会变成下雪 */
const MOTES = 54
/**
 * 回绕区间的**基准**跨度：比基准视口（1280×720）大 1.6 倍，边缘生成/消失看不见。
 *
 * 实际跨度按**当前视口**算（见 viewportSpan）：main.ts 用的是 RESIZE，画布等于
 * 窗口尺寸，写死这份基准值的话，2560×1440 这种常见窗口下飘物只铺满中间
 * 2048×1920 —— 屏幕左右各 256px、上下各 240px 完全没有飘尘。
 */
const SPAN_X = 1280 * 1.6
const SPAN_Y = (720 / Y_SCALE) * 1.6

/** 云影：几块，每块多大 */
const CLOUDS = 5
const CLOUD_R = 320

/**
 * 当前视口的回绕跨度。拿不到场景（单测替身）或视口还没量出来时退回基准值 ——
 * 那时画布就是基准视口，退回即原行为。
 */
function viewportSpan(scene: Phaser.Scene | undefined): { sx: number; sy: number } {
  const w = scene?.scale?.width ?? 0
  const h = scene?.scale?.height ?? 0
  if (!Number.isFinite(w) || !Number.isFinite(h) || w <= 0 || h <= 0) {
    return { sx: SPAN_X, sy: SPAN_Y }
  }
  return { sx: w * 1.6, sy: (h / Y_SCALE) * 1.6 }
}

interface Cloud {
  x: number
  y: number
  r: number
  /** 每块云自己的漂移速度倍数。同速的话几块云像是钉在一个框上一起平移 */
  speed: number
  seed: number
}

/** 一个确定式 LCG，云与飘物的初始撒点每次打开一样 */
function makeRng(seed: number): () => number {
  let s = seed >>> 0
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0
    return s / 4294967296
  }
}

/** 各环飘什么颜色。竹林落叶偏黄绿，溪谷沙尘偏土，古迹浮尘偏灰白 */
const MOTE_TINT: Record<Terrain, number> = {
  bamboo: 0x9dbf62,
  creek: 0xc9b183,
  ruins: 0xb9b4a6,
  // 乱石岗：崖上掉下来的石粉，最冷最白
  scree: 0xc6cdcf,
}

export class Ambient {
  private motes: Mote[]
  private clouds: Cloud[]
  private t = 0
  /** 当前视口的回绕跨度，每帧跟着画布变（RESIZE 下窗口一拉伸就得跟着变） */
  private spanX = SPAN_X
  private spanY = SPAN_Y

  constructor(
    /** 云影层：地面之上、技能预警圈之下 */
    private readonly cloudG: Phaser.GameObjects.Graphics,
    /** 飘物层：角色之上，它们飘在镜头与地面之间 */
    private readonly moteG: Phaser.GameObjects.Graphics,
    cx: number, cy: number,
  ) {
    const { sx, sy } = viewportSpan(cloudG.scene)
    this.spanX = sx
    this.spanY = sy
    // 数量按面积同比放大：只把跨度放大而不加数量，大屏上会稀成原来的几分之几。
    // 基准视口下 area/baseArea = 1，数量与原来一致；更小的窗口保持基准数量，
    // 不为了「密度一致」把飘物砍到玩家看不清
    const area = sx * sy
    const baseArea = SPAN_X * SPAN_Y
    const moteCount = Math.max(MOTES, Math.round(MOTES * (area / baseArea)))
    const cloudCount = Math.max(CLOUDS, Math.round(CLOUDS * (area / baseArea)))
    const rng = makeRng(20260824)
    this.motes = Array.from({ length: moteCount }, () => ({
      x: cx + (rng() - 0.5) * sx,
      y: cy + (rng() - 0.5) * sy,
      z: 4 + rng() * 46,
      spin: rng() * Math.PI * 2,
      r: 1.4 + rng() * 2.6,
      drag: 0.45 + rng() * 0.55,
      seed: rng() * 1000,
    }))
    // 云影撒得比飘物更散：一屏里同时只该看见一两块，多了像天阴了
    this.clouds = Array.from({ length: cloudCount }, () => ({
      x: cx + (rng() - 0.5) * sx * 1.8,
      y: cy + (rng() - 0.5) * sy * 1.8,
      r: CLOUD_R * (0.6 + rng() * 0.8),
      speed: 0.5 + rng() * 0.6,
      seed: rng() * 1000,
    }))
  }

  /** cx / cy 是摄像机中心的**世界**坐标。weather 不传时按晴天处理 */
  update(dtMs: number, cx: number, cy: number, weather?: Weather): void {
    const dt = Math.min(0.1, dtMs / 1000)   // 掉帧时不让粒子瞬移一大段
    this.t += dt
    const { sx, sy } = viewportSpan(this.cloudG.scene)
    this.spanX = sx
    this.spanY = sy
    const w = windAt(this.t)
    this.drawClouds(dt, w, cx, cy, weather)
    this.drawMotes(dt, w, cx, cy)
  }

  private drawClouds(
    dt: number, w: Wind, cx: number, cy: number, weather?: Weather,
  ): void {
    const g = this.cloudG
    g.clear()
    const cloudAlpha = 0.06 * cloudOpacity(weather)
    for (const c of this.clouds) {
      // 云比地面上的东西慢：它在很高的地方，视差上该慢
      c.x += w.x * w.gust * 0.35 * c.speed * dt
      c.y += w.y * w.gust * 0.35 * c.speed * dt
      c.x = wrapAround(c.x, cx, this.spanX * 1.8)
      c.y = wrapAround(c.y, cy, this.spanY * 1.8)
      const sy = screenY(c.y)
      // 一块云影 = 四个错开的椭圆叠出的不规则暗斑。单个椭圆读作一个圆形污点
      for (let k = 0; k < 4; k++) {
        const a = c.seed + k * 1.9
        const rr = c.r * (0.5 + ((k * 37) % 10) / 22)
        // smoothness 给 16 而不是默认的 32：一块 320px 的椭圆 16 段已经看不出
        // 棱角，而 Graphics 的每一段都是一条 commandBuffer 指令
        g.fillStyle(0x101820, cloudAlpha)
        g.fillEllipse(
          c.x + Math.cos(a) * c.r * 0.42,
          sy + Math.sin(a) * c.r * 0.42 * Y_SCALE,
          rr * 2, rr * 2 * Y_SCALE, 16,
        )
      }
    }
  }

  private drawMotes(dt: number, w: Wind, cx: number, cy: number): void {
    const g = this.moteG
    g.clear()
    for (const m of this.motes) {
      // 随风飘 + 一点垂直于风向的摆动（打旋）
      const sway = Math.sin(this.t * 1.7 + m.seed) * 9
      m.x += (w.x * w.gust * m.drag - w.y * sway * 0.06) * dt
      m.y += (w.y * w.gust * m.drag + w.x * sway * 0.03) * dt
      m.x = wrapAround(m.x, cx, this.spanX)
      m.y = wrapAround(m.y, cy, this.spanY)
      m.spin += dt * (1.2 + m.drag * 2.4)

      const tint = MOTE_TINT[ringAt(m.x, m.y)]
      // z 让它离地飘着：屏幕上往上抬 z。同时 z 越高越淡（越远离视线焦平面）
      const sy = screenY(m.y) - m.z
      const a = 0.14 + (1 - m.z / 50) * 0.2
      // 形：一个被自旋压扁的小椭圆。落叶正是这样翻着面飘的
      const flat = Math.abs(Math.cos(m.spin))
      // smoothness 给 8：一颗 3px 的飘物用默认的 32 段是 54 颗 × 32 条指令，
      // 每帧五千多条 commandBuffer，而 8 段在这个尺寸下肉眼无差
      g.fillStyle(tint, a)
      g.fillEllipse(m.x, sy, m.r * 2, m.r * 2 * (0.25 + flat * 0.75), 8)
    }
  }
}
