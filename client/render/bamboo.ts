import Phaser from 'phaser'
import { aerialTint } from './aerial'
import { litColor, mix, shade } from './light'
import { bambooCulms, type Culm } from './bambooLayout'
import { screenY, Y_SCALE } from './project'

/**
 * 竹子。内环满地都是它，所以单开一个文件。
 *
 * 上一版的画法是「4px 宽的矩形 + 顶上两个三角」，读起来是**棍子上顶个箭头**。
 * 缺的三样：
 *
 *   1. **竹节**。竹子之所以一眼认得出是竹子，靠的就是杆上那一圈圈节。
 *      没有节的绿色竖条只是一根棍。
 *   2. **前后层次**。一丛竹子是有纵深的：后面的杆细、矮、暗，被前面的挡住
 *      一部分。所有杆一样粗一样亮时，一丛读起来是并排立着的几根棍。
 *   3. **叶子长在上半段而不是只在顶端**。真竹子的叶是**分层的叶簇**，
 *      每簇是几片细长的披针形叶从一个节点散开，沿杆的上半部错开好几处。
 *      只在顶端画就成了箭头。
 */

const CULM = 0x5f8a44        // 竹杆
const CULM_YOUNG = 0x7ba14e  // 新竹，偏黄绿
const LEAF = 0x6fa04a
const LEAF_DARK = 0x44702f
const LEAF_LIGHT = 0x8fbc5f

/**
 * 一簇叶。从 (px, py) 沿 dir 侧散开 n 片**细长的披针形叶**。
 *
 * 叶形用三点三角，但**长宽比拉到 5:1 以上**——上一版是 12×14 的胖三角，
 * 那个比例读起来是枫叶不是竹叶。每片叶尖端再往下垂一点（竹叶是垂着的），
 * 靠把叶尖的 y 加一个正偏移实现。
 */
function leafSpray(
  g: Phaser.GameObjects.Graphics, px: number, py: number,
  dir: number, len: number, tone: number, rng: () => number,
): void {
  const n = 3 + Math.floor(rng() * 3)
  for (let i = 0; i < n; i++) {
    // 扇形展开：从接近水平到明显下垂
    const a = -0.55 + (i / Math.max(1, n - 1)) * 1.15 + (rng() - 0.5) * 0.18
    const L = len * (0.7 + rng() * 0.5)
    const tipX = px + dir * Math.cos(a) * L
    const tipY = py + Math.sin(a) * L * 0.85
    // 叶片：根部宽 2.2px，往叶尖收成一点。两侧不对称，才不像个等腰三角
    const w = 1.3
    g.fillStyle(tone, 0.92)
    g.fillTriangle(
      px, py - w,
      px, py + w,
      tipX, tipY,
    )
    // 叶脉：一道更亮的细线，只给较长的那几片画
    if (L > len * 0.9) {
      g.lineStyle(0.8, mix(tone, 0xffffff, 0.35), 0.45)
      g.lineBetween(px, py, tipX, tipY)
    }
  }
}

/**
 * 一根竹杆：杆身 + 竹节 + 沿上半段错开的几簇叶。
 *
 * 杆身画两条：宽的暗、窄的亮且偏左。光在左上，所以杆的左侧受光——
 * 一根圆柱只有分出亮暗两侧才立得起来，单色矩形永远是扁的。
 */
function culm(g: Phaser.GameObjects.Graphics, c: Culm, rng: () => number): void {
  const base = c.young ? CULM_YOUNG : CULM
  // 后面的杆整体压暗：空气透视 + 被前面的叶遮着
  const dim = 0.66 + c.depth * 0.34
  // 后排再往雾色混一点：亮度线索（dim）之外补一条色温线索，
  // 两层竹杆才不是「同一平面的深绿与浅绿」
  const body = shade(aerialTint(litColor(base, 0, 1, 0.3), c.depth), dim)
  const lit = shade(aerialTint(litColor(base, -1, -0.4, 0.3), c.depth), dim)
  const topX = c.bx + c.lean
  const topY = c.by - c.h

  // 杆身。用四边形而不是矩形，杆才能带一点倾斜与上细下粗
  const tw = c.hw * 0.72
  g.fillStyle(body, 1)
  g.fillPoints([
    new Phaser.Geom.Point(c.bx - c.hw, c.by),
    new Phaser.Geom.Point(topX - tw, topY),
    new Phaser.Geom.Point(topX + tw, topY),
    new Phaser.Geom.Point(c.bx + c.hw, c.by),
  ], true)
  // 受光的左侧：占杆宽的四成
  g.fillStyle(lit, 1)
  g.fillPoints([
    new Phaser.Geom.Point(c.bx - c.hw, c.by),
    new Phaser.Geom.Point(topX - tw, topY),
    new Phaser.Geom.Point(topX - tw * 0.2, topY),
    new Phaser.Geom.Point(c.bx - c.hw * 0.2, c.by),
  ], true)

  // 竹节：沿杆等距几道横线。**这是竹子最认得出的一笔**。
  // 节距往上略微变密（真竹子下部节长上部节短）
  const nodes = 3 + Math.floor(c.h / 22)
  for (let i = 1; i <= nodes; i++) {
    // t 用平方，节往上聚
    const t = Math.pow(i / (nodes + 1), 0.82)
    const nx = c.bx + c.lean * t
    const ny = c.by - c.h * t
    const w = c.hw * (1 - t * 0.28)
    g.lineStyle(1.2, shade(body, 0.62), 0.9)
    g.lineBetween(nx - w, ny, nx + w, ny)
    // 节的上方一道亮边，节读起来才是"鼓出来一圈"
    g.lineStyle(0.8, mix(body, 0xffffff, 0.25), 0.5)
    g.lineBetween(nx - w, ny - 1.4, nx + w, ny - 1.4)
  }

  // 叶簇：沿上半段错开三到四处，左右交替。顶端那一簇最大
  const tone = c.depth > 0.6 ? LEAF_LIGHT : c.depth > 0.3 ? LEAF : LEAF_DARK
  const sprays = 3 + Math.floor(rng() * 2)
  for (let i = 0; i < sprays; i++) {
    const t = 0.52 + (i / sprays) * 0.48
    const px = c.bx + c.lean * t
    const py = c.by - c.h * t
    const dir = i % 2 === 0 ? -1 : 1
    leafSpray(g, px, py, dir, 9 + (1 - t) * 3 + c.depth * 3, tone, rng)
  }
  // 杆顶再来一小簇，两侧各一片，把杆头收掉
  leafSpray(g, topX, topY + 1, -1, 8 + c.depth * 3, tone, rng)
  leafSpray(g, topX, topY + 1, 1, 7 + c.depth * 3, tone, rng)
}

/**
 * 一丛竹子。(x, y) 是世界坐标的丛心，r 是碰撞半径，h 是视觉高度。
 * 阴影不在这里画——调用方要按全局光向偏移，见 Sprites.ts。
 */
export function drawBambooClump(
  g: Phaser.GameObjects.Graphics, x: number, y: number, r: number,
  h: number, rng: () => number,
): void {
  for (const c of bambooCulms(x, y, r, h, rng)) culm(g, c, rng)
  // 丛脚下一圈落叶：竹丛底下必然有一层积叶，少了这一笔
  // 杆是「插在草地上」而不是「长在竹林里」
  const n = 5 + Math.floor(rng() * 4)
  for (let i = 0; i < n; i++) {
    const a = rng() * Math.PI * 2
    const rr = Math.sqrt(rng()) * r * 0.8
    const lx = x + Math.cos(a) * rr
    const ly = screenY(y + Math.sin(a) * rr * 0.8)
    const len = 4 + rng() * 5
    const ang = rng() * Math.PI
    g.fillStyle(rng() < 0.5 ? LEAF_DARK : 0x7d6b34, 0.4 + rng() * 0.25)
    g.fillTriangle(
      lx, ly - 1,
      lx, ly + 1,
      lx + Math.cos(ang) * len, ly + Math.sin(ang) * len * Y_SCALE,
    )
  }
}
