import type Phaser from 'phaser'
import { litColor, mix, shade, shadowOffset } from './light'
import { screenY } from './project'
import { softShadowRect } from './shadow'

/**
 * 古迹带的断墙。外环全是它。
 *
 * 上一版是「顶面 + 正面 + 一张规整的砖格」。盒子那一步是对的（顶面亮、正面暗，
 * 一眼分出上下），但它读起来是**一堵新墙**，不是断墙：
 *
 *   1. **顶沿是一条直线**。这是最要紧的一条。「断墙」的全部信息量都在那条
 *      碎掉的顶沿上；顶沿平直的话，再多苔痕也只是一堵脏墙。
 *   2. **砖缝是通缝**。真砌体是**错缝**的（上下皮砖各错半块），通缝不但不真，
 *      而且那些贯通的竖线会把墙面切成一条条，读作瓷砖。
 *   3. 每块砖同色。真砌体每块砖的烧成色都不同，这是砌体质感的主要来源。
 *   4. 没有缺砖、没有顺墙面流下来的水痕、顶上不长草。
 *
 * 这一版按「碎顶沿的分段剖面」重画：把墙沿长度切成若干段，每段自己的高度
 * 不同，正面与顶面都按段画。缺口、错缝、砖色抖动、水痕、顶草都挂在这个骨架上。
 */

const STONE = 0x7c7669
const MORTAR = 0x3f3a33
const MOSS = 0x4f6b3a
const WEED = 0x8f8449

/** 一段墙。x0..x1 是屏幕横向范围，h 是这一段的高度 */
export interface WallSeg {
  x0: number
  x1: number
  h: number
  /** 是不是一个大豁口（塌掉大半的一段）。豁口不画顶面压顶石 */
  gap: boolean
}

/** 分段宽度。太宽剖面读不出碎，太窄整段墙变成锯齿 */
const SEG_W = 17
/** 一段最矮能到满高的几成。低于这个墙就断成两截了，碰撞盒还在，看着说不通 */
const MIN_KEEP = 0.42

/**
 * 碎顶沿的分段剖面。
 *
 * 高度分布故意**偏向满高**（`1 - rng()²·k`）：大多数段接近原高、少数段塌得深，
 * 这样读作「一堵墙塌了几处」。均匀分布出来的是锯齿状的城垛，那是另一回事。
 *
 * 每堵墙至少有一个明显豁口——一段都不缺的话它还是一堵完整的墙。
 */
export function wallProfile(w: number, h: number, rng: () => number): WallSeg[] {
  // 坏视口可能把宽高算成 NaN/Infinity：w=NaN 让段数为 NaN、循环一圈不跑，
  // 随后 segs[lo].h 抛错；h=NaN 则静默产出 NaN 几何。都按 0 退化成空墙。
  const width = Number.isFinite(w) && w > 0 ? w : 0
  const height = Number.isFinite(h) && h > 0 ? h : 0
  const n = Math.max(2, Math.round(width / SEG_W))
  const segs: WallSeg[] = []
  for (let i = 0; i < n; i++) {
    const r = rng()
    // r² 让分布压向 0，于是 1 - r²·0.58 压向 1（满高）
    const k = 1 - r * r * (1 - MIN_KEEP)
    segs.push({
      x0: (width * i) / n,
      x1: (width * (i + 1)) / n,
      h: height * k,
      gap: k < MIN_KEEP + 0.16,
    })
  }
  // 保证至少一个豁口：没有的话把最矮那一段压下去
  if (!segs.some((s) => s.gap)) {
    let lo = 0
    for (let i = 1; i < segs.length; i++) if (segs[i].h < segs[lo].h) lo = i
    segs[lo].h = height * (MIN_KEEP + 0.05)
    segs[lo].gap = true
  }
  return segs
}

/**
 * 一段墙面上的错缝砌体。
 *
 * 错缝：奇数皮砖整体右移半块。**这是砌体和瓷砖的区别**——通缝的竖线会贯通
 * 整个墙面，把它切成一条条。
 */
function brickwork(
  g: Phaser.GameObjects.Graphics,
  x0: number, top: number, w: number, hh: number, rng: () => number,
): void {
  const BW = 26          // 砖长
  const BH = 11          // 皮高
  const rows = Math.max(1, Math.floor(hh / BH))
  for (let r = 0; r < rows; r++) {
    const y = top + hh - (r + 1) * BH
    const off = r % 2 === 0 ? 0 : BW / 2
    for (let bx = x0 - BW + off; bx < x0 + w; bx += BW) {
      const left = Math.max(x0, bx)
      const right = Math.min(x0 + w, bx + BW - 1.5)
      if (right - left < 1.5) continue
      // 每块砖的色抖一点。砌体质感主要就来自这个
      const tone = shade(litColor(STONE, 0, 1, 0.45), 0.86 + rng() * 0.28)
      if (rng() < 0.055) {
        // 缺砖：一个凹进去的洞。比砖色暗得多，上沿留一道亮边当洞口
        g.fillStyle(shade(MORTAR, 0.55), 1)
        g.fillRect(left, y, right - left, BH - 1.5)
        g.fillStyle(mix(STONE, 0xffffff, 0.15), 0.4)
        g.fillRect(left, y, right - left, 1)
        continue
      }
      g.fillStyle(tone, 1)
      g.fillRect(left, y, right - left, BH - 1.5)
      // 砖的上沿一道亮边、下沿一道暗边，一块砖才有厚度
      g.fillStyle(mix(tone, 0xffffff, 0.18), 0.55)
      g.fillRect(left, y, right - left, 1)
      g.fillStyle(shade(tone, 0.72), 0.6)
      g.fillRect(left, y + BH - 2.5, right - left, 1)
    }
  }
}

/**
 * 一堵断墙。o 是碰撞矩形，h 是视觉高度。
 * 剖面按 x 分段，正面与顶面都跟着段走。
 */
export function drawRuinWall(
  g: Phaser.GameObjects.Graphics,
  o: { x: number; y: number; w: number; h: number },
  h: number, rng: () => number,
): void {
  const backY = screenY(o.y)
  const frontY = screenY(o.y + o.h)
  const depth = Math.max(3, frontY - backY)
  const segs = wallProfile(o.w, h, rng)

  // ── 地面投影。按满高算，剖面的缺口不影响脚下那一片 ──
  const sh = shadowOffset(h)
  softShadowRect(g, o.x - 3 + sh.dx, backY + 2 + sh.dy, o.w + 6, depth + 3, 0.34)

  // ── 正面：逐段画 ──────────────────────────────────
  for (const s of segs) {
    const x0 = o.x + s.x0
    const w = s.x1 - s.x0
    const top = frontY - s.h
    g.fillStyle(litColor(STONE, 0, 1, 0.45), 1)
    g.fillRect(x0, top, w, s.h)
    brickwork(g, x0, top, w, s.h, rng)
  }
  // 侧光：整面一起压，四带渐变。**必须在砌体之后**，否则会被每块砖的填色盖掉
  for (let i = 0; i < 4; i++) {
    g.fillStyle(0x000000, i * 0.032)
    g.fillRect(o.x + (o.w * i) / 4, frontY - h, o.w / 4 + 1, h)
  }

  // ── 顶面：逐段画。豁口那几段不画压顶石，只留一层碎渣 ──
  for (let i = 0; i < segs.length; i++) {
    const s = segs[i]
    const x0 = o.x + s.x0
    const w = s.x1 - s.x0
    const top = frontY - s.h
    g.fillStyle(litColor(STONE, 0, -1, 0.45), 1)
    g.fillRect(x0, top - depth, w, depth)
    // 顶面的石板。**不能留成一块平的亮灰**：顶面是全场最亮的面，一大片
    // 无纹理的亮灰会把视线全吸过去，一整条城墙读作一排立着的亮板子。
    // 从上往下看到的是墙芯的砌块，所以是横向的一层层，不是正面那种错缝
    for (let ty = top - depth + 5; ty < top - 1; ty += 6) {
      g.fillStyle(shade(STONE, 0.72), 0.4)
      g.fillRect(x0, ty, w, 1)
    }
    for (let tx = x0 + 7 + rng() * 6; tx < x0 + w; tx += 11 + rng() * 6) {
      g.fillStyle(shade(STONE, 0.68), 0.35)
      g.fillRect(tx, top - depth, 1, depth)
    }
    if (s.gap) {
      // 塌下来的断口：一层乱石渣，顶面没有完整的压顶石
      for (let k = 0; k < Math.max(2, Math.round(w / 6)); k++) {
        g.fillStyle(shade(STONE, 0.7 + rng() * 0.4), 0.9)
        g.fillRect(
          x0 + rng() * Math.max(1, w - 4), top - depth + rng() * depth,
          3 + rng() * 4, 2 + rng() * 2,
        )
      }
    } else {
      // 压顶石：顶面前沿一排横砌的石块，断墙的顶原本是这样收口的。
      // 亮度只提 0.16——提到 0.28 那一版，一整条城墙的顶沿是一道刺眼的白线
      g.fillStyle(mix(STONE, 0xffffff, 0.16), 1)
      g.fillRect(x0, top - 2.5, w, 3)
      g.lineStyle(1, MORTAR, 0.6)
      for (let bx = x0 + 9; bx < x0 + w; bx += 13) g.lineBetween(bx, top - 2.5, bx, top)
    }
    // 竖向断口：**只画在相邻两段真的错开的地方**。
    // 每一段都画的话，17px 一道全高暗缝会把整堵墙切成一根根柱子（实测就是这样），
    // 而错缝砌体本身已经把墙面分割得够碎了。错开不到 6% 的相邻段不算断口。
    const prev = segs[i - 1]
    if (prev && Math.abs(prev.h - s.h) > h * 0.06) {
      const notchTop = frontY - Math.max(prev.h, s.h)
      g.fillStyle(0x000000, 0.26)
      g.fillRect(x0 - 0.75, notchTop - depth, 1.5, Math.max(prev.h, s.h) + depth)
    }
  }

  // ── 顺墙面流下来的水痕。从顶沿往下几道深色，古迹最省事的一笔旧感 ──
  for (let i = 0; i < Math.max(2, Math.round(o.w / 46)); i++) {
    const sx = o.x + 4 + rng() * Math.max(1, o.w - 8)
    // 找这个 x 落在哪一段，水痕从那一段的顶沿起
    const seg = segs.find((s) => sx - o.x >= s.x0 && sx - o.x < s.x1) ?? segs[0]
    const top = frontY - seg.h
    const len = seg.h * (0.4 + rng() * 0.5)
    g.fillStyle(0x000000, 0.1 + rng() * 0.08)
    g.fillRect(sx, top, 2 + rng() * 3, len)
  }

  // ── 苔痕：顶面与正面各来几块。苔长在阴面与积水处，所以正面偏下、顶面偏后 ──
  for (let i = 0; i < Math.max(2, Math.floor(o.w / 55)); i++) {
    const seg = segs[Math.floor(rng() * segs.length)]
    const sx = o.x + seg.x0 + rng() * (seg.x1 - seg.x0)
    const top = frontY - seg.h
    g.fillStyle(MOSS, 0.28 + rng() * 0.24)
    g.fillEllipse(sx, top - depth + rng() * depth * 0.6, 8 + rng() * 11, 3 + rng() * 2)
    g.fillStyle(MOSS, 0.22 + rng() * 0.22)
    g.fillEllipse(sx, frontY - rng() * seg.h * 0.45, 7 + rng() * 10, 3 + rng() * 2)
  }

  // ── 顶上长出来的荒草。**这一笔最卖「废弃」** ──
  // 只从不是豁口的段长（豁口是新塌的断面，还来不及长东西）
  for (const s of segs) {
    if (s.gap || rng() > 0.55) continue
    const sx = o.x + (s.x0 + s.x1) / 2 + (rng() - 0.5) * (s.x1 - s.x0) * 0.6
    const top = frontY - s.h - depth + 2
    const blades = 3 + Math.floor(rng() * 3)
    for (let k = 0; k < blades; k++) {
      const hh = 6 + rng() * 8
      const lean = (rng() - 0.5) * 8
      g.lineStyle(1.1, k % 2 === 0 ? WEED : shade(WEED, 0.72), 0.75)
      g.lineBetween(sx + (k - 1) * 1.8, top, sx + lean, top - hh)
    }
  }
}
