import { screenY, Y_SCALE } from './project'

/**
 * 竹丛的**布局**。纯函数、不碰 Phaser，所以能直接单测——
 * 和 labels.ts 同一个约定。
 *
 * 为什么必须和画法分开：bamboo.ts 里用到了 `new Phaser.Geom.Point`，那是个
 * **运行时值**，esbuild 保不住这条 import，于是 node 环境的测试一 import
 * 就走进 Phaser 的 device/OS.js 去读 window，直接 ReferenceError。
 * 只在类型位置出现的 Phaser（如 shadow.ts 的 `Phaser.GameObjects.Graphics`）
 * 会被擦掉，所以那些文件测得动——这条区别踩过一次，记在这里。
 */

/** 一根竹杆的布局。分离出来是为了能单测层次顺序与尺寸随深度的单调关系 */
export interface Culm {
  /** 杆底的屏幕坐标 */
  bx: number
  by: number
  /** 高度，像素 */
  h: number
  /** 杆底半宽 */
  hw: number
  /** 纵深 0..1：0 最后（最远、最暗、最细），1 最前 */
  depth: number
  /** 杆的倾斜：杆顶相对杆底的横向偏移 */
  lean: number
  /** 是不是新竹（偏黄绿）。一丛里掺一两根，颜色才不是一片死绿 */
  young: boolean
}

/**
 * 排一丛竹杆，**已按纵深从后到前排好序**。
 *
 * 纵深由杆底的世界 y 决定（y 越大越靠前），而不是随机给——随机给的话
 * 后面的杆可能画在前面的杆之上，遮挡关系就反了。
 *
 * 杆底散布在 ±0.55r：碰撞半径 r 是整丛的范围，杆不能撒满整个 r，
 * 否则外圈的杆看着像长在丛外面。
 */
export function bambooCulms(
  x: number, y: number, r: number, h: number, rng: () => number,
): Culm[] {
  const n = 6 + Math.floor(rng() * 4)
  const raw = Array.from({ length: n }, () => {
    // 杆底的世界坐标偏移。纵向范围比横向小：一丛竹子在地上的足迹是扁的
    const ox = (rng() - 0.5) * r * 1.1
    const oy = (rng() - 0.5) * r * 0.85
    return { ox, oy, k: rng(), young: rng() < 0.25, lean: (rng() - 0.5) * 0.22 }
  })
  // 按世界 y 从小到大 = 从后到前
  raw.sort((a, b) => a.oy - b.oy)
  return raw.map((s, i) => {
    // depth 用**排序后的下标**而不是 oy 本身：oy 的分布不均匀，
    // 用下标能保证「最后那根一定最暗、最前那根一定最亮」，梯度也均匀
    const depth = n === 1 ? 1 : i / (n - 1)
    // 后面的杆矮 30%、细 30%。h 本身再叠一点随机，一丛才不是齐头的
    const scale = 0.7 + depth * 0.3
    return {
      bx: x + s.ox,
      by: screenY(y + s.oy),
      h: h * scale * (0.82 + s.k * 0.36),
      hw: 1.3 + depth * 1.1,
      depth,
      lean: s.lean * h * 0.12,
      young: s.young,
    }
  })
}
