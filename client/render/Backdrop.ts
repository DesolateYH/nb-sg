import Phaser from 'phaser'
import { VIEW_H, VIEW_W } from '../../shared/constants'
import { TERRAIN_BANDS, type MapDef, type Terrain } from '../../shared/map'

/**
 * 巴郡东郊的四层视差背景。与 Effects.ts 一样属于渲染层：
 * 纯 Graphics 画，不加载任何素材文件，没有版权问题。
 *
 * 分层与 scrollFactor：
 *   天空   0     —— 贴屏，晨雾青灰渐变到暖黄，右上一轮朝阳
 *   远山   0.15  —— 三重川东丘陵剪影，越远越淡
 *   中景   0.4   —— 按地貌切换：密竹林 / 稀竹加水光 / 古迹残塔断墙
 *   近景   1.0   —— 世界坐标，竹丛、溪石、断碑、草簇，压在平台与角色之下
 *
 * 所有装饰位置来自固定种子的线性同余发生器，不用 Math.random()：
 * 同一张图每次打开长得一模一样，出问题好复现。
 */

const DEPTH_SKY = -100
const DEPTH_RIDGE = -80
const DEPTH_MID = -60
/** 比平台（-10）更靠后，也在角色（0）之后 */
const DEPTH_NEAR = -15

/** Numerical Recipes 的 LCG 参数，够用且不依赖任何库 */
function makeRng(seed: number): () => number {
  let s = seed >>> 0
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0
    return s / 4294967296
  }
}

function lerpColor(a: number, b: number, t: number): number {
  const ar = (a >> 16) & 0xff
  const ag = (a >> 8) & 0xff
  const ab = a & 0xff
  const br = (b >> 16) & 0xff
  const bg = (b >> 8) & 0xff
  const bb = b & 0xff
  const r = Math.round(ar + (br - ar) * t)
  const g = Math.round(ag + (bg - ag) * t)
  const bl = Math.round(ab + (bb - ab) * t)
  return (r << 16) | (g << 8) | bl
}

/**
 * scrollFactor=f 的层要铺多宽才能一路盖满：
 * 摄像机 scrollX 最多走到 width-VIEW_W，该层内容只跟着挪 f 倍。
 */
function spanFor(map: MapDef, scrollFactor: number): number {
  return VIEW_W + scrollFactor * Math.max(0, map.width - VIEW_W)
}

function layer(scene: Phaser.Scene, scrollFactor: number, depth: number): Phaser.GameObjects.Graphics {
  return scene.add.graphics().setScrollFactor(scrollFactor).setDepth(depth)
}

// ---------------------------------------------------------------------------
// 天空
// ---------------------------------------------------------------------------

const SKY_TOP = 0x33475e
const SKY_MID = 0x71808a
const SKY_BOTTOM = 0xd9c49d
/** 青灰到雾灰的占比，剩下的给暖黄 */
const SKY_SPLIT = 0.55
const SKY_BANDS = 64

function drawSky(scene: Phaser.Scene): void {
  const g = layer(scene, 0, DEPTH_SKY)
  // 逐条横带插值，而不是 fillGradientStyle——后者在 Canvas 回退渲染器下只取第一个颜色
  const h = VIEW_H / SKY_BANDS
  for (let i = 0; i < SKY_BANDS; i++) {
    const t = i / (SKY_BANDS - 1)
    const color = t < SKY_SPLIT
      ? lerpColor(SKY_TOP, SKY_MID, t / SKY_SPLIT)
      : lerpColor(SKY_MID, SKY_BOTTOM, (t - SKY_SPLIT) / (1 - SKY_SPLIT))
    g.fillStyle(color, 1)
    // 多画 1px 免得带间露缝
    g.fillRect(0, i * h, VIEW_W, h + 1)
  }

  // 朝阳：一圈圈递减透明度的实心圆，堆出柔光
  const sx = VIEW_W * 0.74
  const sy = VIEW_H * 0.30
  for (let i = 10; i >= 1; i--) {
    g.fillStyle(0xffe9bd, 0.045)
    g.fillCircle(sx, sy, 22 + i * 13)
  }
  g.fillStyle(0xfff3d6, 0.85)
  g.fillCircle(sx, sy, 22)
}

// ---------------------------------------------------------------------------
// 远山：三重川东丘陵
// ---------------------------------------------------------------------------

interface Hump {
  cx: number
  h: number
  w: number
}

const RIDGES = [
  { base: 470, amp: 95, step: 205, color: 0x56697e, alpha: 0.55, seed: 1013 },
  { base: 514, amp: 118, step: 168, color: 0x455a70, alpha: 0.7, seed: 2027 },
  { base: 556, amp: 138, step: 132, color: 0x374a5f, alpha: 0.85, seed: 3041 },
]

/**
 * 余弦丘叠加。川东丘陵是一个个陡而独立的锥形包，所以用窄而高的丘，
 * 相邻丘重叠的部分自然叠成山脊线。
 */
function humpY(x: number, humps: Hump[], base: number): number {
  let y = base
  for (const p of humps) {
    const d = Math.abs(x - p.cx)
    if (d > p.w) continue
    y -= p.h * 0.5 * (1 + Math.cos((Math.PI * d) / p.w))
  }
  return y
}

function drawRidges(scene: Phaser.Scene, map: MapDef): void {
  const span = spanFor(map, 0.15)
  const g = layer(scene, 0.15, DEPTH_RIDGE)

  for (const r of RIDGES) {
    const rng = makeRng(r.seed)
    const humps: Hump[] = []
    // 左右各多铺一个丘，免得边缘露出平直的截断
    for (let cx = -r.step; cx < span + r.step; cx += r.step) {
      humps.push({
        cx: cx + (rng() - 0.5) * r.step * 0.5,
        h: r.amp * (0.55 + rng() * 0.45),
        w: r.step * (0.8 + rng() * 0.5),
      })
    }

    const pts: number[] = [0, VIEW_H]
    for (let x = 0; x <= span; x += 6) pts.push(x, humpY(x, humps, r.base))
    pts.push(span, VIEW_H)

    g.fillStyle(r.color, r.alpha)
    g.fillPoints(toPoints(pts), true)
  }
}

function toPoints(flat: number[]): Phaser.Geom.Point[] {
  const out: Phaser.Geom.Point[] = []
  for (let i = 0; i < flat.length; i += 2) out.push(new Phaser.Geom.Point(flat[i], flat[i + 1]))
  return out
}

// ---------------------------------------------------------------------------
// 中景：按地貌切换
// ---------------------------------------------------------------------------

const MID_SCROLL = 0.4
/** 中景的地平线。抬到主地面（640）之上 90px，竹子根部才不会长在角色脚边 */
const MID_HORIZON = 550
/**
 * 大气透视：整层压一次透明度，配上偏冷偏亮的颜色，才会退到远山之后去。
 * 第一版用了和近景同一档的深绿并且不压 alpha，结果是一面竹墙糊住整个远山。
 */
const MID_ALPHA = 0.58

const BAMBOO_DARK = 0x4a6156
const BAMBOO_NODE = 0x3a4f45
const RUIN_STONE = 0x4e5660
/** 断口比塔身暗一档，才看得出是缺了一块 */
const RUIN_BREAK = 0x3a4048
const WATER_SHEEN = 0x8fb6c4

/**
 * 世界 x 映射到中景层 x。
 * scrollFactor=f 的层，摄像机在 camX 时层坐标 L 出现在屏幕 L − f·camX。
 * 玩家在世界 W 时 camX ≈ W − VIEW_W/2，要让 W 处的地貌正好在屏幕中央：
 *   L − f·(W − VIEW_W/2) = VIEW_W/2  ⟹  L = f·W + (1−f)·VIEW_W/2
 *
 * 第一版按 span/width 等比缩放，等于把整个世界压进 2448px，
 * 结果是站在竹林里就看见溪谷的水光、站在溪谷里已经看见残塔。
 *
 * 视差层不可能在所有摄像机位置都对齐——屏幕两侧必然提前或滞后露出邻段内容，
 * 所以相邻段一律重叠着画，不硬切。
 */
function midX(worldX: number): number {
  return MID_SCROLL * worldX + (1 - MID_SCROLL) * (VIEW_W / 2)
}

/** 相邻地貌在世界坐标下的重叠宽度，让过渡糊掉而不是切一刀 */
const BAND_OVERLAP = 260

/** 一根竹子的剪影：竹杆 + 竹节 + 顶上几片叶 */
function bambooStalk(
  g: Phaser.GameObjects.Graphics,
  x: number, groundY: number, h: number, w: number, rng: () => number,
): void {
  const top = groundY - h
  g.fillStyle(BAMBOO_DARK, 1)
  g.fillRect(x, top, w, h)

  // 竹节：比竹杆稍宽的横箍
  g.fillStyle(BAMBOO_NODE, 1)
  const seg = h / (3 + Math.floor(rng() * 3))
  for (let y = top + seg; y < groundY - 4; y += seg) {
    g.fillRect(x - 1, y, w + 2, 2)
  }

  // 叶：从竹梢斜出去的细长三角
  g.fillStyle(BAMBOO_DARK, 1)
  const leaves = 3 + Math.floor(rng() * 3)
  for (let i = 0; i < leaves; i++) {
    const dir = rng() < 0.5 ? -1 : 1
    const ly = top + rng() * h * 0.3
    const len = 22 + rng() * 30
    g.fillTriangle(
      x + w / 2, ly,
      x + w / 2 + dir * len, ly - 8 - rng() * 12,
      x + w / 2 + dir * len * 0.55, ly + 6,
    )
  }
}

/** 残塔：几层往上收的梯形，顶部斜切成断口 */
function brokenPagoda(
  g: Phaser.GameObjects.Graphics,
  cx: number, groundY: number, tiers: number, tierH: number, baseW: number,
): void {
  g.fillStyle(RUIN_STONE, 1)
  for (let i = 0; i < tiers; i++) {
    const w = baseW * (1 - i * 0.16)
    const y = groundY - (i + 1) * tierH
    // 塔身
    g.fillRect(cx - w / 2, y, w, tierH)
    // 挑檐
    const eave = w * 1.22
    g.fillTriangle(cx - eave / 2, y + 6, cx + eave / 2, y + 6, cx, y - 5)
  }
  // 断口：最上一层削掉一个斜角
  const topY = groundY - tiers * tierH
  const topW = baseW * (1 - (tiers - 1) * 0.16)
  g.fillStyle(RUIN_BREAK, 1)
  g.fillTriangle(cx - topW / 2, topY, cx + topW * 0.1, topY, cx - topW / 2, topY + tierH * 0.7)
}

/** 断墙：带垛口的墙体，右端斜着塌下去 */
function brokenWall(
  g: Phaser.GameObjects.Graphics,
  x: number, groundY: number, w: number, h: number,
): void {
  g.fillStyle(RUIN_STONE, 1)
  g.fillRect(x, groundY - h, w, h)
  // 垛口
  const merlon = 18
  for (let mx = x; mx + merlon <= x + w; mx += merlon * 2) {
    g.fillRect(mx, groundY - h - 12, merlon, 12)
  }
  // 右端塌陷：盖一层更暗的三角当塌口，剪影层不需要真的挖透
  g.fillStyle(RUIN_BREAK, 1)
  g.fillTriangle(x + w, groundY - h - 12, x + w, groundY - h * 0.35, x + w - w * 0.28, groundY - h - 12)
}

function drawMid(scene: Phaser.Scene, map: MapDef): void {
  const span = spanFor(map, MID_SCROLL)
  const g = layer(scene, MID_SCROLL, DEPTH_MID).setAlpha(MID_ALPHA)

  const bandOf = (t: Terrain): { from: number; to: number } => {
    const b = TERRAIN_BANDS.find((x) => x.terrain === t)!
    return {
      from: Math.max(0, midX(b.from - BAND_OVERLAP)),
      to: Math.min(span, midX(Math.min(b.to, map.width) + BAND_OVERLAP)),
    }
  }

  // 地平线下的一条土带，把中景与远山分开
  g.fillStyle(0x3d4f47, 0.9)
  g.fillRect(0, MID_HORIZON, span, VIEW_H - MID_HORIZON)

  // ── 竹林坡：竹林 ──
  {
    const { from, to } = bandOf('bamboo')
    const rng = makeRng(5051)
    for (let x = from; x < to; x += 26 + rng() * 34) {
      bambooStalk(g, x, MID_HORIZON + 6, 110 + rng() * 120, 4 + rng() * 4, rng)
    }
  }

  // ── 溪谷：稀竹 + 水面反光 ──
  {
    const { from, to } = bandOf('creek')
    const rng = makeRng(6067)
    for (let x = from; x < to; x += 78 + rng() * 110) {
      bambooStalk(g, x, MID_HORIZON + 6, 80 + rng() * 80, 4 + rng() * 3, rng)
    }
    // 横向光带，读作远处的水面
    for (let i = 0; i < 26; i++) {
      const wx = from + rng() * (to - from)
      const wy = MID_HORIZON + 14 + rng() * 50
      g.fillStyle(WATER_SHEEN, 0.08 + rng() * 0.10)
      g.fillRect(wx, wy, 40 + rng() * 110, 2 + rng() * 2)
    }
  }

  // ── 古迹残垣：残塔 + 断墙 ──
  {
    const { from, to } = bandOf('ruins')
    const rng = makeRng(7079)
    brokenPagoda(g, from + (to - from) * 0.22, MID_HORIZON + 6, 4, 46, 96)
    brokenPagoda(g, from + (to - from) * 0.62, MID_HORIZON + 6, 3, 40, 78)
    brokenWall(g, from + (to - from) * 0.36, MID_HORIZON + 6, 150, 70)
    brokenWall(g, from + (to - from) * 0.78, MID_HORIZON + 6, 190, 58)
    // 零星几根残竹，别让右段太秃
    for (let x = from; x < to; x += 165 + rng() * 190) {
      bambooStalk(g, x, MID_HORIZON + 6, 70 + rng() * 60, 4, rng)
    }
  }
}

// ---------------------------------------------------------------------------
// 近景装饰：世界坐标，跟着摄像机 1:1
// ---------------------------------------------------------------------------

const NEAR_BAMBOO = 0x1f2c23
const NEAR_STONE = 0x343a40
const GRASS = 0x33512f

function grassTuft(
  g: Phaser.GameObjects.Graphics, x: number, groundY: number, rng: () => number,
): void {
  g.fillStyle(GRASS, 0.9)
  const blades = 3 + Math.floor(rng() * 3)
  for (let i = 0; i < blades; i++) {
    const bx = x + (i - blades / 2) * 3
    const h = 8 + rng() * 12
    const lean = (rng() - 0.5) * 7
    g.fillTriangle(bx, groundY, bx + 2.5, groundY, bx + lean, groundY - h)
  }
}

function rock(
  g: Phaser.GameObjects.Graphics, x: number, groundY: number, rng: () => number,
): void {
  const w = 16 + rng() * 30
  const h = 10 + rng() * 20
  g.fillStyle(NEAR_STONE, 1)
  g.fillPoints(
    toPoints([
      x, groundY,
      x + w * 0.15, groundY - h * 0.75,
      x + w * 0.5, groundY - h,
      x + w * 0.85, groundY - h * 0.6,
      x + w, groundY,
    ]),
    true,
  )
}

/** 断碑：竖石板，顶上缺一角 */
function stele(g: Phaser.GameObjects.Graphics, x: number, groundY: number, rng: () => number): void {
  const w = 14 + rng() * 8
  const h = 40 + rng() * 40
  g.fillStyle(NEAR_STONE, 1)
  g.fillRect(x, groundY - h, w, h)
  // 缺角
  g.fillStyle(0x22262b, 1)
  g.fillTriangle(x + w, groundY - h, x + w, groundY - h + h * 0.28, x + w * 0.35, groundY - h)
  // 底座
  g.fillStyle(NEAR_STONE, 1)
  g.fillRect(x - 5, groundY - 7, w + 10, 7)
}

function drawNear(scene: Phaser.Scene, map: MapDef): void {
  const g = layer(scene, 1, DEPTH_NEAR)
  const groundY = map.platforms[0].y
  const rng = makeRng(8093)

  for (const band of TERRAIN_BANDS) {
    const to = Math.min(band.to, map.width)

    if (band.terrain === 'bamboo') {
      for (let x = band.from + 40; x < to; x += 170 + rng() * 160) {
        const stalks = 2 + Math.floor(rng() * 3)
        for (let i = 0; i < stalks; i++) {
          const sx = x + i * (9 + rng() * 9)
          g.fillStyle(NEAR_BAMBOO, 1)
          const h = 80 + rng() * 90
          const w = 6 + rng() * 4
          g.fillRect(sx, groundY - h, w, h)
          g.fillStyle(0x16201a, 1)
          for (let y = groundY - h + 22; y < groundY - 6; y += 26) g.fillRect(sx - 1, y, w + 2, 2)
          // 竹梢的叶
          g.fillStyle(NEAR_BAMBOO, 1)
          for (let k = 0; k < 3; k++) {
            const dir = rng() < 0.5 ? -1 : 1
            const ly = groundY - h + rng() * 26
            const len = 20 + rng() * 24
            g.fillTriangle(sx + w / 2, ly, sx + w / 2 + dir * len, ly - 10, sx + w / 2 + dir * len * 0.5, ly + 5)
          }
        }
      }
    }

    if (band.terrain === 'creek') {
      for (let x = band.from + 30; x < to; x += 90 + rng() * 110) {
        rock(g, x, groundY, rng)
      }
      // 水草：比草簇细高，偏青
      for (let x = band.from + 60; x < to; x += 70 + rng() * 90) {
        g.fillStyle(0x2f5a52, 0.9)
        for (let i = 0; i < 4; i++) {
          const bx = x + i * 4
          const h = 16 + rng() * 20
          g.fillTriangle(bx, groundY, bx + 2, groundY, bx + (rng() - 0.5) * 10, groundY - h)
        }
      }
    }

    if (band.terrain === 'ruins') {
      for (let x = band.from + 50; x < to; x += 210 + rng() * 200) {
        stele(g, x, groundY, rng)
      }
      // 碎砖堆
      for (let x = band.from + 120; x < to; x += 150 + rng() * 170) {
        g.fillStyle(NEAR_STONE, 1)
        const bricks = 3 + Math.floor(rng() * 4)
        for (let i = 0; i < bricks; i++) {
          g.fillRect(x + rng() * 26, groundY - 6 - Math.floor(rng() * 3) * 6, 14 + rng() * 10, 6)
        }
      }
    }

    // 三段都撒草簇
    for (let x = band.from; x < to; x += 34 + rng() * 60) {
      grassTuft(g, x, groundY, rng)
    }
  }
}

/** 画一次就不动了，没有 update 开销 */
export function drawBackdrop(scene: Phaser.Scene, map: MapDef): void {
  drawSky(scene)
  drawRidges(scene, map)
  drawMid(scene, map)
  drawNear(scene, map)
}
