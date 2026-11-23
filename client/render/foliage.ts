import type Phaser from 'phaser'
import { blocked, ringAt, type MapDef, type Terrain } from '../../shared/map'
import { windAt } from './ambient'
import { shade } from './light'
import { hash2 } from './noise'
import { screenY } from './project'

/**
 * 会随风摆的草。
 *
 * ground.ts 已经在地上撒了几千撮草，但那一层是**烤进静态贴图**的——一根都不动。
 * 第 11 轮加了飘尘与云影之后，画面里会动的东西是「天上的」；地面仍然是一张
 * 死图。而俯视角下玩家看得最多的就是脚下这一片地。
 *
 * 这一层只在**摄像机附近**长草，而且是**无状态**的：
 *
 * 位置不存数组，而是按世界坐标切成 96px 的格子，每格用 hash2 决定「这儿有没有
 * 一撮草、长在格内哪个位置、摆动相位是多少」。好处有三：
 *   1. 草的位置**固定在世界里**，摄像机移动时不会跟着漂（数组 + 环形回绕的
 *      做法会漂，那对飘尘无所谓，对长在地上的草就完全不行）
 *   2. 不需要任何状态，重连 / 传送后立刻是对的
 *   3. 只遍历视野内的格子，地图多大都一样开销
 *
 * 摆动一律问 ambient.ts 的 windAt——风是全局唯一的，各处自己写一个 sin
 * 会让草往一边倒、旗子往另一边飘。
 */

/** 世界坐标的格边长。一格最多一撮草 */
const CELL = 96
/** 一格里长草的概率 */
const DENSITY = 0.62
/** 视野外再多算这么多格，边缘的草不会在屏幕边上凭空出现 */
const MARGIN = 1

/** 撒草时避开障碍用的半径。草长在墙里 / 水里都说不通 */
const CLEARANCE = 14

const SEED_HAS = 91127
const SEED_X = 40213
const SEED_Y = 77719
const SEED_PH = 15451
const SEED_KIND = 60899

/** 各环长什么。竹林是青草，溪谷带是芦苇，古迹带是荒草 */
interface FoliageStyle {
  color: number
  /** 叶高的基准，像素 */
  h: number
  /** 叶片数 */
  blades: number
  /** 随风摆幅的倍数。芦苇最高最软，荒草最硬 */
  sway: number
}

const STYLE: Record<Terrain, FoliageStyle> = {
  // 竹林：青草，摆幅基准
  bamboo: { color: 0x6fa04a, h: 9, blades: 4, sway: 1 },
  // 溪谷：芦苇。最高最软——细长中空的杆本来就摆得最厉害
  creek: { color: 0x8aa257, h: 13, blades: 3, sway: 1.5 },
  // 古迹：荒草。干枯发脆，摆得最少
  ruins: { color: 0x9a9152, h: 8, blades: 3, sway: 0.5 },
  // 乱石岗：石缝里挤出来的一点苔与矮草。最矮最少 —— 石头缝里长不出别的
  scree: { color: 0x6b7358, h: 6, blades: 2, sway: 0.4 },
}

/** 一格里那一撮草的全部参数。由 hash2 决定，算一次就能一直用 */
interface Tuft {
  wx: number
  wy: number
  st: FoliageStyle
  /** 摆动相位 */
  phase: number
  /** 尺寸倍数 */
  scale: number
}

/**
 * 叶高 `frac` 处的横向摆量（0 = 根，1 = 叶尖）。
 *
 * **demo 自创的摆动幅度**，无官方数值出处；风本身问 ambient.ts 的 windAt，
 * 这里只把「一阵风 + 这一撮自己的相位」翻译成一根叶片的弯法。
 *
 * 为什么按叶高弯曲而不是整根平移：一根直挺挺整体倾倒的草读作硬塑料片。
 * 真实叶片是根不动、越往上弯得越多，中段必须在根与尖之间（smootherstep）。
 * 画法上用两笔从根出发、末端错开（一笔到半高、一笔到叶尖）来读出这层弯，
 * 不必为此把 Graphics 的画线改成 Bezier。
 *
 * 非有限入参一律返回 0：一条 NaN 坐标会让整撮草静默消失；负风强/负高度
 * 不存在，按「不摆」处理而不是反向。
 */
export function swayLean(
  t: number, phase: number, gust: number, sway: number, h: number, frac: number,
): number {
  // 显式链式检查代替数组 + every：这个函数每撮草每帧都跑，不值得造数组与回调。
  // 判据逐项同序，短路位置也相同。
  if (!Number.isFinite(t) || !Number.isFinite(phase) || !Number.isFinite(gust)
    || !Number.isFinite(sway) || !Number.isFinite(h) || !Number.isFinite(frac)) return 0
  if (!(gust > 0) || !(sway > 0) || !(h > 0)) return 0
  const f = Math.min(1, Math.max(0, frac))
  const gu = Math.min(1.5, gust)
  const sw = Math.min(2, sway)
  // 两个不互质周期的节拍：单正弦是可数的拍子，一眼看出是程序生成的。
  // 与 Foliage 原来的整体节拍同源，所以对既有画面只是「弯」这一笔的差别。
  const s = Math.sin(t * 1.9 + phase) * 0.6 + Math.sin(t * 0.7 + phase * 0.4) * 0.4
  const bend = f * f * f * (f * (f * 6 - 15) + 10)
  // +0 把 -0 归一：s 为负且 frac=0 时会算出 -0，Object.is(-0, 0) 为 false
  return s * gu * sw * h * 0.42 * bend + 0
}

export class Foliage {
  private t = 0
  /**
   * 每个格子「有没有草、长在哪、什么样」的判定结果。
   *
   * 为什么值得缓存：格子的一切都由 hash2(gx, gy) 决定，**逐帧算出来的是
   * 同一个答案**；而其中 `blocked()` 要遍历全部 418 个障碍。一屏约 180 格 ×
   * 418 = 每帧七万五千次障碍判定，纯粹白算。
   *
   * 不需要淘汰：整张地图 9600/96 = 100×100 = 10000 格，全存下来也就一万项。
   * 地图是常量，所以缓存的生命期就是这一局。
   */
  private cells = new Map<number, Tuft | null>()

  constructor(
    private readonly g: Phaser.GameObjects.Graphics,
    private readonly map: MapDef,
  ) {}

  /** 一个格子该长什么。null 表示这格不长草 */
  private cellAt(gx: number, gy: number): Tuft | null {
    // 键用「行 × 4096 + 列」而不是字符串：拼字符串每帧一万八千次也是开销
    const key = gy * 4096 + gx
    const hit = this.cells.get(key)
    if (hit !== undefined) return hit
    let out: Tuft | null = null
    if (hash2(gx, gy, SEED_HAS) <= DENSITY) {
      const wx = gx * CELL + hash2(gx, gy, SEED_X) * CELL
      const wy = gy * CELL + hash2(gx, gy, SEED_Y) * CELL
      const inside = wx >= 8 && wy >= 8
        && wx <= this.map.width - 8 && wy <= this.map.height - 8
      if (inside && !blocked(this.map, wx, wy, CLEARANCE)) {
        out = {
          wx,
          wy,
          st: STYLE[ringAt(wx, wy)],
          phase: hash2(gx, gy, SEED_PH) * Math.PI * 2,
          scale: 0.75 + hash2(gx, gy, SEED_KIND) * 0.6,
        }
      }
    }
    this.cells.set(key, out)
    return out
  }

  /**
   * cx / cy 是摄像机中心的**世界**坐标，vw / vh 是视野的世界尺寸。
   * 纵向要除回 Y_SCALE：摄像机活在投影空间。
   */
  update(dtMs: number, cx: number, cy: number, vw: number, vh: number): void {
    this.t += Math.min(0.1, dtMs / 1000)
    const w = windAt(this.t)
    const g = this.g
    g.clear()

    // 上下界都用 floor：右 / 下沿所在的那一格是 floor((c + v/2)/CELL)，
    // 用 ceil 会多算一整格（那一格整格都在视野外，画出来的草也看不见，
    // 纯浪费 blocked() 判定）。两端对称之后，视野外最多只多算 MARGIN+1 格。
    const x0 = Math.floor((cx - vw / 2) / CELL) - MARGIN
    const x1 = Math.floor((cx + vw / 2) / CELL) + MARGIN
    const y0 = Math.floor((cy - vh / 2) / CELL) - MARGIN
    const y1 = Math.floor((cy + vh / 2) / CELL) + MARGIN

    for (let gx = x0; gx <= x1; gx++) {
      for (let gy = y0; gy <= y1; gy++) {
        const c = this.cellAt(gx, gy)
        if (!c) continue
        this.tuft(c.wx, screenY(c.wy), c.st, c.phase, c.scale, w.gust)
      }
    }
  }

  /**
   * 一撮草。**立着的东西不压 Y_SCALE**（压了草就趴下了），
   * 这条规矩和 ground.ts 的 grassTuft 一致。
   *
   * 摆动：叶尖沿风向偏移，偏移量随叶高线性增大（根不动、尖摆得最多），
   * 相位里掺进这一撮自己的 phase，所以一片草不是整体同步倒。
   */
  private tuft(
    x: number, sy: number, st: FoliageStyle,
    phase: number, scale: number, gust: number,
  ): void {
    const h = st.h * scale
    // 根不动、半高弯一半、叶尖弯到底：两段落线读出弧度
    const midLean = swayLean(this.t, phase, gust, st.sway, h, 0.5)
    const tipLean = swayLean(this.t, phase, gust, st.sway, h, 1)
    for (let i = 0; i < st.blades; i++) {
      const k = i / Math.max(1, st.blades - 1) - 0.5
      const bx = x + k * 3.4 * scale
      const bh = h * (0.72 + ((i * 3) % 4) * 0.12)
      // 两笔都从根起：宽的暗笔只到半高（按 0.5 的摆量），窄的亮笔到叶尖
      // （按 1 的摆量）。两笔末端错开，叶片读起来是「下半截有厚度、上半截
      // 往风向弯出去」，而不是一根两端齐平的硬棍。
      g2(this.g, 1.6, shade(st.color, 0.7), 0.75,
        bx, sy, bx + midLean + k * 1.1, sy - bh * 0.5)
      g2(this.g, 0.9, st.color, 0.8,
        bx, sy, bx + tipLean + k * 2.2, sy - bh)
    }
  }
}

/** 画一根叶片。抽出来只是为了让 tuft 里那两行不至于超长 */
function g2(
  g: Phaser.GameObjects.Graphics, width: number, color: number, alpha: number,
  x0: number, y0: number, x1: number, y1: number,
): void {
  g.lineStyle(width, color, alpha)
  g.lineBetween(x0, y0, x1, y1)
}
