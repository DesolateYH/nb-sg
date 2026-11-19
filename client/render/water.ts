import type Phaser from 'phaser'
import { mix, shade } from './light'
import { fbm } from './noise'
import { screenY, Y_SCALE } from './project'

/**
 * 溪水。
 *
 * 上一版是「一圈起伏的多边形填一个蓝 + 随机撒白色短横线」。起伏的边缘那一笔
 * 是对的，剩下两笔不对：
 *
 *   1. **水体是单色的**。一整片 0x4f8ba3 的蓝，没有深浅——真实的浅溪从岸边
 *      到中心是从「看得见河床」渐变到「看不见底」的。缺了这个梯度，水面读起来
 *      是一块蓝色的纸，边缘再怎么起伏也救不回来。
 *   2. **白色短横线读作纸屑**。随机撒的等长等亮短线没有任何走向和成因。
 *      水面的亮点是有来源的：水下的石头会在下游拖出尾波，岸边会有一线泡沫。
 *
 * 这一版：湿岸两档 → 三层深浅的水体 → 水下石头 → 石后尾波 → 岸线泡沫 → 芦苇。
 * 波纹的位置走 noise.ts 的 fbm 而不是纯随机——fbm 有空间相关性，出来的是
 * 成片的粼光而不是均匀噪点。
 *
 * **本文件不出现 Phaser 的运行时值**（fillPoints 接受 any[]，用普通 {x,y}
 * 就够），所以整段能在 node 环境下单测。见 bambooLayout.ts 顶部那条说明。
 */

/** 水色。从岸边到中心：浅（偏绿，见底）→ 中 → 深（偏靛） */
const SHALLOW = 0x6fa8a8
const MID = 0x4f8ba3
const DEEP = 0x35657f
/** 湿泥岸与干岸 */
const BANK_WET = 0x4a3b28
const BANK_DRY = 0x7a6647
const FOAM = 0xdaf0f4
const REED = 0x6f8f45

/** 轮廓上的一点。带**外法线**，深浅分层要沿法线内缩 */
export interface Pt { x: number; y: number; nx: number; ny: number }

/**
 * 沿矩形周长走一圈，采样出一条**边缘起伏**的闭合轮廓（世界坐标）。
 *
 * 每个采样点沿该边的**外法线**推 j 个像素。j 的分布故意偏向内侧
 * （`rng() - 0.6`）：偏外的话轮廓会盖到岸上去，而碰撞判定认的还是那个矩形，
 * 玩家会看到自己站在水里。
 *
 * 法线一并带出来，供 insetOutline 用。
 */
export function waterOutline(
  x: number, y: number, w: number, h: number,
  rng: () => number, wobble = 9,
): Pt[] {
  // 非有限或非正的尺寸无法构成轮廓；继续算下去 step 会变成 Infinity/NaN，
  // 采样点坐标也会被毒化。直接返回空数组，下游 insetOutline/drawCreek 对空数组安全。
  if (!Number.isFinite(w) || !Number.isFinite(h) || w <= 0 || h <= 0) return []
  const long = Math.max(w, h)
  const step = Math.max(12, long / 14)
  const out: Pt[] = []
  const walk = (
    x0: number, y0: number, dx: number, dy: number, len: number,
    nx: number, ny: number,
  ): void => {
    for (let t = 0; t < len; t += step) {
      const j = (rng() - 0.6) * wobble
      out.push({ x: x0 + dx * t + nx * j, y: y0 + dy * t + ny * j, nx, ny })
    }
  }
  walk(x, y, 1, 0, w, 0, -1)                  // 上边，外法线朝上
  walk(x + w, y, 0, 1, h, 1, 0)               // 右边
  walk(x + w, y + h, -1, 0, w, 0, 1)          // 下边
  walk(x, y + h, 0, -1, h, -1, 0)             // 左边

  // 法线做一次三点平滑。**角点必须拿到斜法线**：单轴法线的角点内缩时只沿一个
  // 轴移动，另一个轴仍停在外边界上，于是内层的四角各戳出一个尖，正好顶到
  // 最外那条水线——深浅带子在四角捏成一个点。平滑之后角点是 45°，四角一起收。
  const n = out.length
  if (n === 0) return []
  return out.map((p, i) => {
    const a = out[(i - 1 + n) % n]
    const b = out[(i + 1) % n]
    const nx = a.nx + p.nx * 2 + b.nx
    const ny = a.ny + p.ny * 2 + b.ny
    const len = Math.hypot(nx, ny) || 1
    return { ...p, nx: nx / len, ny: ny / len }
  })
}

/**
 * 沿各点的外法线**等距内缩**（d > 0）或外扩（d < 0）。
 *
 * **不能按中心缩放。** 试过：一条 300×40 的水道按 0.55 缩放之后，长轴收掉
 * 135px、短轴只收 9px，得到的是一个远离两岸的小矩形——三层深浅读起来是
 * 三块叠着的蓝方块，而不是一条从岸到心渐深的溪。等距内缩得到的带子
 * 处处等宽、跟着形状走。
 *
 * d 会被夹到短边的一半以内：内缩过头会让轮廓自交，填出来是个蝴蝶结。
 */
export function insetOutline(pts: Pt[], d: number, w: number, h: number): Pt[] {
  // 坏尺寸/坏内缩量会算出 NaN 的 cap 或 k，沿法线把每个点都毒成 NaN，
  // 水面整层静默消失。非有限按 0 处理：尺寸退成零带宽，内缩量退成不缩。
  const sw = Number.isFinite(w) && w > 0 ? w : 0
  const sh = Number.isFinite(h) && h > 0 ? h : 0
  const cap = Math.max(0, Math.min(sw, sh) / 2 - 1.5)
  const k = Number.isFinite(d) ? Math.min(d, cap) : 0
  return pts.map((p) => ({ ...p, x: p.x - p.nx * k, y: p.y - p.ny * k }))
}

/** 世界坐标的闭合轮廓压成屏幕坐标 */
function toScreen(pts: Pt[]): { x: number; y: number }[] {
  return pts.map((p) => ({ x: p.x, y: screenY(p.y) }))
}

/**
 * 一块溪水。o 是那个碰撞矩形。
 *
 * 走向：长边即水流方向。所有有方向的笔（尾波、粼光、泡沫）都顺着它，
 * 横着画的水面读起来是一滩死水。
 */
export function drawCreek(
  g: Phaser.GameObjects.Graphics,
  o: { x: number; y: number; w: number; h: number },
  rng: () => number,
): void {
  const cx = o.x + o.w / 2
  const cy = o.y + o.h / 2
  const horiz = o.w >= o.h
  // 水流单位向量（世界坐标）
  const fx = horiz ? 1 : 0
  const fy = horiz ? 0 : 1

  const edge = waterOutline(o.x, o.y, o.w, o.h, rng)
  const band = (d: number) => toScreen(insetOutline(edge, d, o.w, o.h))
  // 带宽按短边取，窄水道也要能分出三档。短边 40px 时每档 5px
  const step = Math.max(3.5, Math.min(o.w, o.h) * 0.13)

  // ── 岸 ──────────────────────────────────────────────
  // 干岸：最外一圈浅土色，把水从草地上"抬"起来
  g.fillStyle(BANK_DRY, 0.42)
  g.fillPoints(band(-step * 1.7), true)
  // 湿岸：贴着水线一圈深色。湿土永远比干土深，这是「刚被水漫过」的唯一线索
  g.fillStyle(BANK_WET, 0.55)
  g.fillPoints(band(-step * 0.7), true)

  // ── 水体：三层等宽的带子，浅 → 中 → 深 ─────────────
  g.fillStyle(SHALLOW, 0.82)
  g.fillPoints(band(0), true)
  g.fillStyle(MID, 0.62)
  g.fillPoints(band(step), true)
  g.fillStyle(DEEP, 0.5)
  g.fillPoints(band(step * 2.1), true)

  // ── 水下的石头 + 石后尾波 ──────────────────────────
  // 石头压在水色之上但用低 alpha，读作「隔着水看见的」而不是「浮在水面」
  const stones = 1 + Math.floor(rng() * 3)
  for (let i = 0; i < stones; i++) {
    const sx = o.x + 8 + rng() * Math.max(1, o.w - 16)
    const sy = o.y + 5 + rng() * Math.max(1, o.h - 10)
    const r = 3 + rng() * 4
    const ssy = screenY(sy)
    g.fillStyle(0x4a4638, 0.45)
    g.fillEllipse(sx, ssy, r * 2.2, r * 2.2 * Y_SCALE + 1)
    g.fillStyle(0x8b8570, 0.3)
    g.fillEllipse(sx - r * 0.3, ssy - r * 0.25, r * 1.1, r * 0.6)
    // 尾波：从石头往下游拉两道张开的亮线，这才是水面亮点的成因
    const wake = 9 + rng() * 12
    g.lineStyle(1.2, FOAM, 0.34)
    for (const s of [-1, 1]) {
      const px = -fy * s
      const py = fx * s
      g.lineBetween(
        sx + fx * r, ssy + fy * r * Y_SCALE,
        sx + fx * wake + px * 4, ssy + (fy * wake + py * 4) * Y_SCALE,
      )
    }
  }

  // ── 粼光：位置走 fbm，成片而不是均匀噪点 ───────────
  const n = Math.max(8, Math.floor(Math.max(o.w, o.h) / 11))
  for (let i = 0; i < n; i++) {
    const px = o.x + 5 + rng() * Math.max(1, o.w - 10)
    const py = o.y + 4 + rng() * Math.max(1, o.h - 8)
    // fbm 门限：低于门限的点跳过，于是亮点成片出现
    if (fbm(px / 260, py / 260, 8823, 4, 3) < 0.47) continue
    const len = 5 + rng() * 13
    const psy = screenY(py)
    g.fillStyle(FOAM, 0.24 + rng() * 0.26)
    if (horiz) g.fillRect(px, psy, len, 1)
    else g.fillRect(px, psy, 1, Math.max(1, len * Y_SCALE))
  }

  // ── 岸线泡沫：只画顺流那两条长边，短边（上下游端口）不画 ──
  // 端口画泡沫会读成「水到这儿断了」，而这些矩形是首尾相接的一段溪
  g.lineStyle(1.4, FOAM, 0.4)
  const foamStep = Math.max(10, Math.max(o.w, o.h) / 12)
  if (horiz) {
    for (let t = 4; t < o.w - 4; t += foamStep) {
      if (rng() < 0.35) continue                      // 断续的，不是一条实线
      // 两条长边都画：泡沫是「水拍岸」的痕迹，只画朝镜头那条会读成
      // 只有近岸起泡沫。同一处 t 两边一起画，rng 序列不变，下游芦苇照旧
      const len = foamStep * 0.55
      g.lineBetween(o.x + t, screenY(o.y) - 1, o.x + t + len, screenY(o.y) - 1)
      g.lineBetween(o.x + t, screenY(o.y + o.h) + 1, o.x + t + len, screenY(o.y + o.h) + 1)
    }
  } else {
    for (let t = 4; t < o.h - 4; t += foamStep) {
      if (rng() < 0.35) continue
      const len = foamStep * 0.55 * Y_SCALE
      const y0 = screenY(o.y + t)
      g.lineBetween(o.x - 1, y0, o.x - 1, y0 + len)
      g.lineBetween(o.x + o.w + 1, y0, o.x + o.w + 1, y0 + len)
    }
  }

  // ── 芦苇：贴着岸长几撮，立着的东西不压 Y_SCALE ──────
  const reeds = 2 + Math.floor(rng() * 3)
  for (let i = 0; i < reeds; i++) {
    // 沿长边随机取一点，横向推到岸外一点
    const t = rng()
    const rx = horiz ? o.x + t * o.w : o.x + (rng() < 0.5 ? -3 : o.w + 3)
    const ry = horiz ? o.y + (rng() < 0.5 ? -3 : o.h + 3) : o.y + t * o.h
    const rsy = screenY(ry)
    const blades = 3 + Math.floor(rng() * 3)
    for (let k = 0; k < blades; k++) {
      const hh = 9 + rng() * 9
      const lean = (rng() - 0.5) * 6
      g.lineStyle(1.2, k % 2 === 0 ? REED : shade(REED, 0.72), 0.8)
      g.lineBetween(rx + (k - 1) * 1.6, rsy, rx + lean, rsy - hh)
    }
    // 一两支穗
    if (rng() < 0.6) {
      g.fillStyle(mix(REED, 0xd8c98a, 0.55), 0.85)
      g.fillEllipse(rx + (rng() - 0.5) * 4, rsy - 16, 2.4, 6)
    }
  }
}
