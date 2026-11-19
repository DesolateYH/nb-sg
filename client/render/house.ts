import type Phaser from 'phaser'
import { litColor, mix, shade, shadowOffset } from './light'
import { screenY } from './project'
import { softShadowRect } from './shadow'

/**
 * 村舍。中心村那六间院落。
 *
 * 上一版已经把「双坡 + 屋脊 + 檐口」画出来了，但每一坡是**一块纯色矩形**，
 * 缩到一屏看是一大片平的褐色板。屋顶占掉精灵将近一半的面积，它平不平
 * 决定整间屋子立不立得起来。
 *
 * 这一版补的都是**屋面上的东西**，不是再加一层色：
 *
 *   1. **瓦垄 × 瓦陇**。原来只有顺坡的竖线（瓦垄），没有横向的**瓦陇**
 *      （一行行瓦的搭接线）。真屋面是网格，只有竖线时读作一排栅栏。
 *   2. **屋脊两端起翘**。这是中式屋顶最认得出的一笔，两个小三角就够。
 *      没有它，屋脊只是一条横线，屋顶可以是任何文化的。
 *   3. **椽头**。屋檐挑出墙体，从下面看得见一排椽子的断面。少了这一排，
 *      屋顶和墙是两块拼在一起的色，不是一个屋檐盖着一堵墙。
 *   4. **屋顶的厚度**。屋面边沿一圈深色，读作「这层瓦是有厚度的」。
 *   5. **夯土的水平层**。夯土墙本来就是一层一层夯上去的，横向分层既真实
 *      又正好给那面大白墙加了纹理。
 *   6. 石砌台基、木质角柱、门楣、格子窗。
 *
 * 形制按**悬山顶**（spec 里定的：汉末巴蜀民居是悬山，屋檐挑出墙体），
 * 不做庑殿的四坡——四坡能多两个受光面、在俯视下更好读，但那是宫室的形制。
 */

const TILE = 0x6a6053        // 瓦
const EARTH = 0x77644a       // 夯土
const TIMBER = 0x5a452c      // 木构
const PLINTH = 0x807a6b      // 台基石

/** 屋檐挑出墙体多少像素 */
const EAVE = 7
/** 墙占总高的比例，剩下给屋顶 */
const WALL_RATIO = 0.55
/** 屋脊在屋面纵向的位置。0.38 而不是 0.5：镜头是俯视带倾角，前坡看着更大 */
const RIDGE_AT = 0.38

export interface Rect { x: number; y: number; w: number; h: number }

/**
 * 屋面的几条关键横线（屏幕 y）。抽出来是为了单测那几条不变量——
 * 屋脊必须在屋面之内、檐口必须低于屋脊、屋顶不能盖住自己的墙。
 */
export interface RoofLines {
  /** 屋面后沿 */
  back: number
  /** 屋脊 */
  ridge: number
  /** 屋面前沿（檐口线）= 墙顶 */
  front: number
  /** 墙脚 */
  base: number
  wallH: number
  roofH: number
}

export function roofLines(o: Rect, h: number): RoofLines {
  // 非有限高度会把整组屋脊/墙高都算成 NaN，屋顶整层静默消失。按 0 退化成无屋顶。
  const hh = Number.isFinite(h) && h > 0 ? h : 0
  const backY = screenY(o.y)
  const frontY = screenY(o.y + o.h)
  const wallH = hh * WALL_RATIO
  const roofH = hh - wallH
  const back = backY - wallH - roofH
  const front = frontY - wallH
  return {
    back,
    ridge: back + (front - back) * RIDGE_AT,
    front,
    base: frontY,
    wallH,
    roofH,
  }
}

/** 一面墙上的夯土层：横向等距分层，每层交界一道暗线 + 上方一道亮边 */
function rammedEarth(
  g: Phaser.GameObjects.Graphics, x: number, top: number, w: number, hh: number,
): void {
  // 每层 7px 上下。汉代夯土一层大约一尺，按这个比例在 33px 高的墙上是四五层
  const layers = Math.max(3, Math.round(hh / 7))
  for (let i = 1; i < layers; i++) {
    const y = top + (hh * i) / layers
    g.fillStyle(shade(EARTH, 0.72), 0.75)
    g.fillRect(x, y, w, 1)
    g.fillStyle(mix(EARTH, 0xffffff, 0.16), 0.45)
    g.fillRect(x, y + 1, w, 1)
  }
}

/**
 * 一坡屋面上的瓦格。lit 决定亮暗基调。
 *
 * **横竖都要画**：竖线是瓦垄（一列瓦的边），横线是瓦陇（一行瓦的搭接）。
 * 只有竖线时屋面读作一排栅栏，加上横线才是屋面。
 */
function tileGrid(
  g: Phaser.GameObjects.Graphics,
  x0: number, y0: number, w: number, hh: number, base: number,
): void {
  if (hh < 2) return
  // 竖：瓦垄，间距 9
  g.lineStyle(1, shade(base, 0.7), 0.55)
  for (let tx = x0 + 5; tx < x0 + w; tx += 9) g.lineBetween(tx, y0, tx, y0 + hh)
  // 横：瓦陇。每行下缘一道暗线 + 紧贴其下一道亮线，读作瓦片的搭接台阶
  for (let ty = y0 + 6; ty < y0 + hh; ty += 6) {
    g.fillStyle(shade(base, 0.66), 0.5)
    g.fillRect(x0, ty, w, 1)
    g.fillStyle(mix(base, 0xffffff, 0.22), 0.32)
    g.fillRect(x0, ty + 1, w, 1)
  }
}

/**
 * 一间村舍。o 是碰撞矩形，h 是视觉总高。
 * rng 只用来定门窗位置与苔痕，形制本身是确定的。
 */
export function drawHouse(
  g: Phaser.GameObjects.Graphics, o: Rect, h: number, rng: () => number,
): void {
  const L = roofLines(o, h)
  const rx = o.x - EAVE
  const rw = o.w + EAVE * 2

  // ── 地面投影 ──────────────────────────────────────
  const sh = shadowOffset(h)
  softShadowRect(
    g, rx - 2 + sh.dx, screenY(o.y) + 2 + sh.dy,
    rw + 4, Math.max(4, L.base - screenY(o.y)) + 4, 0.36,
  )

  // ── 台基：墙脚一圈石，比墙宽一点 ──────────────────
  g.fillStyle(litColor(PLINTH, 0, 1, 0.4), 1)
  g.fillRect(o.x - 3, L.base - 5, o.w + 6, 5)
  g.fillStyle(mix(PLINTH, 0xffffff, 0.25), 0.7)
  g.fillRect(o.x - 3, L.base - 5, o.w + 6, 1.5)

  // ── 夯土墙 ────────────────────────────────────────
  // 正面朝镜头（法线朝下），背着光，中间调偏暗
  const wallTop = L.front
  const wallBot = L.base - 5
  const wallH = wallBot - wallTop
  g.fillStyle(litColor(EARTH, 0, 1, 0.34), 1)
  g.fillRect(o.x, wallTop, o.w, wallH)
  rammedEarth(g, o.x, wallTop, o.w, wallH)
  // 左端受侧光：光在左上。四带渐变而不是一刀切
  for (let i = 0; i < 4; i++) {
    g.fillStyle(0x000000, i * 0.035)
    g.fillRect(o.x + (o.w * i) / 4, wallTop, o.w / 4 + 1, wallH)
  }
  // 角柱：两端各一根木柱。夯土墙的转角一定有木骨，也把墙的两头收住
  g.fillStyle(litColor(TIMBER, -1, -0.3, 0.35), 1)
  g.fillRect(o.x, wallTop, 4, wallH)
  g.fillStyle(litColor(TIMBER, 1, 0.3, 0.35), 1)
  g.fillRect(o.x + o.w - 4, wallTop, 4, wallH)

  // ── 门：门洞 + 门楣 + 里面一点暖光 ────────────────
  const doorW = 15
  const doorH = wallH * 0.78
  // 门的右界。门楣比门洞每边宽出 3px，所以门洞右界还要再让 3px。
  // 有窗时窗在右端（窗框左沿 = o.x+o.w-31），门必须整扇让开它：
  // 不避开的话门会滑到窗底下，而窗画在门之上，读作「门上开了一扇窗」
  // （原实现就是这么重叠的，由 tests/houseDoorWindow.test.ts 兜住）。
  // 没窗时沿用原来的余量——门楣右沿离角柱左沿 1px。
  const doorFrameOver = 3
  const clearRight = o.w > 90
    ? o.x + o.w - 30 - 1 - 4
    : o.x + o.w - 4 - 1
  const doorRight = clearRight - doorFrameOver - doorW
  const doorX = o.x + 8 + rng() * Math.max(1, doorRight - (o.x + 8))
  g.fillStyle(0x241d17, 1)
  g.fillRect(doorX, wallBot - doorH, doorW, doorH)
  // 屋里的光。门洞是纯黑时读作一个方洞，有光才读作「有人住」
  g.fillStyle(0x7a5324, 0.5)
  g.fillRect(doorX + 2, wallBot - doorH * 0.55, doorW - 4, doorH * 0.55)
  // 门楣：一根横木压在门洞上，比门宽出两头
  g.fillStyle(litColor(TIMBER, 0, -1, 0.35), 1)
  g.fillRect(doorX - 3, wallBot - doorH - 3, doorW + 6, 3)

  // ── 窗：格子窗，只有够宽的屋子才开 ────────────────
  if (o.w > 90) {
    const wx = o.x + o.w - 30
    const wy = wallTop + wallH * 0.28
    g.fillStyle(0x2b241c, 1)
    g.fillRect(wx, wy, 16, 12)
    g.lineStyle(1, mix(TIMBER, 0xffffff, 0.3), 0.85)
    g.lineBetween(wx + 5.5, wy, wx + 5.5, wy + 12)
    g.lineBetween(wx + 10.5, wy, wx + 10.5, wy + 12)
    g.lineBetween(wx, wy + 6, wx + 16, wy + 6)
    // 窗框
    g.lineStyle(1.5, litColor(TIMBER, 0, -1, 0.3), 1)
    g.strokeRect(wx - 1, wy - 1, 18, 14)
  }

  // ── 屋檐投在墙上的影子 ───────────────────────────
  // 悬山顶挑出墙体，墙顶那一条必然是暗的
  g.fillStyle(0x000000, 0.26)
  g.fillRect(o.x, wallTop, o.w, 5)

  // ── 屋面：后坡（受光）+ 前坡（背光）─────────────
  const backH = L.ridge - L.back
  const frontH = L.front - L.ridge
  const backTone = litColor(TILE, 0, -1, 0.42)
  const frontTone = litColor(TILE, 0, 1, 0.42)
  g.fillStyle(backTone, 1)
  g.fillRect(rx, L.back, rw, backH)
  g.fillStyle(frontTone, 1)
  g.fillRect(rx, L.ridge, rw, frontH)
  tileGrid(g, rx, L.back, rw, backH, backTone)
  tileGrid(g, rx, L.ridge, rw, frontH, frontTone)
  // 屋面也吃侧光：左端亮、右端暗
  for (let i = 0; i < 4; i++) {
    g.fillStyle(0x000000, i * 0.028)
    g.fillRect(rx + (rw * i) / 4, L.back, rw / 4 + 1, L.front - L.back)
  }

  // ── 屋顶的厚度：屋面四周一圈深色边 ───────────────
  g.fillStyle(shade(TILE, 0.5), 1)
  g.fillRect(rx, L.back, rw, 2)                 // 后沿
  g.fillRect(rx, L.front - 2.5, rw, 2.5)        // 檐口
  g.fillRect(rx, L.back, 2, L.front - L.back)   // 左端（山面）
  g.fillRect(rx + rw - 2, L.back, 2, L.front - L.back)

  // ── 椽头：檐下一排椽子的断面 ─────────────────────
  for (let tx = rx + 4; tx < rx + rw - 3; tx += 8) {
    g.fillStyle(shade(TIMBER, 0.8), 0.9)
    g.fillRect(tx, L.front - 1, 4, 2.5)
  }

  // ── 屋脊 + 脊瓦 + 两端起翘 ──────────────────────
  g.fillStyle(shade(TILE, 0.52), 1)
  g.fillRect(rx, L.ridge - 2.5, rw, 4)
  // 脊上一线高光：脊瓦的棱正对着光，屋顶最亮的一条
  g.fillStyle(mix(TILE, 0xffffff, 0.34), 0.8)
  g.fillRect(rx, L.ridge - 3.5, rw, 1.5)
  // 脊瓦：一排小鼓包
  g.fillStyle(shade(TILE, 0.68), 0.9)
  for (let tx = rx + 3; tx < rx + rw - 2; tx += 7) {
    g.fillEllipse(tx, L.ridge - 2.5, 5, 3)
  }
  // **两端起翘**。中式屋顶最认得出的一笔：屋脊到两头往上扬起
  for (const s of [0, 1]) {
    const ex = s === 0 ? rx : rx + rw
    const dir = s === 0 ? 1 : -1
    g.fillStyle(shade(TILE, 0.46), 1)
    g.fillTriangle(
      ex, L.ridge - 1,
      ex, L.ridge - 9,
      ex + dir * 11, L.ridge - 1,
    )
    // 翘头的一点亮边
    g.lineStyle(1.2, mix(TILE, 0xffffff, 0.3), 0.7)
    g.lineBetween(ex, L.ridge - 9, ex + dir * 11, L.ridge - 1)
  }

  // ── 苔痕：屋面上几块，只在前坡（背光面积大，苔也长在阴面）──
  for (let i = 0; i < Math.max(2, Math.floor(o.w / 70)); i++) {
    g.fillStyle(0x4f6b3a, 0.22 + rng() * 0.2)
    g.fillEllipse(
      rx + 6 + rng() * Math.max(1, rw - 12),
      L.ridge + 3 + rng() * Math.max(1, frontH - 6),
      8 + rng() * 12, 3 + rng() * 3,
    )
  }
}
