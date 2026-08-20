import Phaser from 'phaser'
import { terrainAt, TERRAIN_BANDS, type MapDef, type Platform } from '../../shared/map'

/**
 * 渲染层与逻辑层的唯一接缝。
 * 全部用 Graphics 画，不加载素材文件。
 */

/** 与 Backdrop.ts 同一套确定式伪随机，苔痕碎石每次打开长得一样 */
function makeRng(seed: number): () => number {
  let s = seed >>> 0
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0
    return s / 4294967296
  }
}

const GRASS_TOP = 0x4b7a3c
const SOIL = 0x6b4f34
const SOIL_DARK = 0x4a3524
const WOOD = 0x7a5a37
const WOOD_DARK = 0x543c24
// 台阶石材刻意调暖，跟中景那层冷灰的断墙残塔拉开层次，
// 否则站在古迹段分不清哪块能踩、哪块是背景。
const STONE = 0x7c7669
const STONE_DARK = 0x554f45
const MOSS = 0x4f6b3a
const STREAM = 0x4f8ba3

/** 土台：草沿 + 土壁 + 几缕垂草 */
function dirtLedge(g: Phaser.GameObjects.Graphics, pl: Platform, rng: () => number): void {
  g.fillStyle(SOIL, 1)
  g.fillRect(pl.x, pl.y, pl.w, pl.h)
  g.fillStyle(SOIL_DARK, 1)
  g.fillRect(pl.x, pl.y + pl.h - 5, pl.w, 5)
  // 草沿压在台面顶上，比台子略宽一点，看起来是长出来的
  g.fillStyle(GRASS_TOP, 1)
  g.fillRect(pl.x - 2, pl.y - 3, pl.w + 4, 6)
  // 垂草：从台沿往下挂
  g.fillStyle(GRASS_TOP, 0.85)
  for (let x = pl.x + 4; x < pl.x + pl.w - 4; x += 11 + rng() * 16) {
    const h = 5 + rng() * 11
    g.fillTriangle(x, pl.y + 2, x + 3, pl.y + 2, x + (rng() - 0.5) * 5, pl.y + 2 + h)
  }
}

/** 木栈：横向木板 + 两根支撑柱 */
function woodDeck(g: Phaser.GameObjects.Graphics, pl: Platform, groundY: number): void {
  // 支撑柱先画，会被板压住上端
  g.fillStyle(WOOD_DARK, 1)
  for (const px of [pl.x + 16, pl.x + pl.w - 26]) {
    g.fillRect(px, pl.y + pl.h, 10, groundY - pl.y - pl.h)
  }
  // 斜撑
  g.fillStyle(WOOD_DARK, 0.75)
  g.fillTriangle(
    pl.x + 20, pl.y + pl.h,
    pl.x + 26, pl.y + pl.h,
    pl.x + 62, groundY,
  )
  g.fillTriangle(
    pl.x + pl.w - 22, pl.y + pl.h,
    pl.x + pl.w - 16, pl.y + pl.h,
    pl.x + pl.w - 58, groundY,
  )

  g.fillStyle(WOOD, 1)
  g.fillRect(pl.x, pl.y, pl.w, pl.h)
  // 板缝
  g.fillStyle(WOOD_DARK, 1)
  for (let x = pl.x + 22; x < pl.x + pl.w; x += 22) g.fillRect(x, pl.y, 2, pl.h)
  g.fillRect(pl.x, pl.y + pl.h - 3, pl.w, 3)
  // 台面高光，木板朝上的那一面
  g.fillStyle(0x9a7448, 1)
  g.fillRect(pl.x, pl.y, pl.w, 3)
}

/** 石阶：砖缝 + 苔痕 */
function stoneStep(g: Phaser.GameObjects.Graphics, pl: Platform, rng: () => number): void {
  g.fillStyle(STONE, 1)
  g.fillRect(pl.x, pl.y, pl.w, pl.h)
  g.fillStyle(STONE_DARK, 1)
  g.fillRect(pl.x, pl.y + pl.h - 4, pl.w, 4)
  // 砖缝：错缝排布
  g.lineStyle(1, STONE_DARK, 0.9)
  const brick = 34
  for (let x = pl.x; x < pl.x + pl.w; x += brick) {
    g.lineBetween(x, pl.y, x, pl.y + pl.h * 0.55)
  }
  for (let x = pl.x + brick / 2; x < pl.x + pl.w; x += brick) {
    g.lineBetween(x, pl.y + pl.h * 0.55, x, pl.y + pl.h)
  }
  g.lineBetween(pl.x, pl.y + pl.h * 0.55, pl.x + pl.w, pl.y + pl.h * 0.55)
  // 苔痕
  for (let i = 0; i < Math.max(2, Math.floor(pl.w / 60)); i++) {
    const mx = pl.x + rng() * (pl.w - 24)
    g.fillStyle(MOSS, 0.45 + rng() * 0.3)
    g.fillRect(mx, pl.y, 12 + rng() * 16, 3)
  }
  g.fillStyle(0x9a937f, 1)
  g.fillRect(pl.x, pl.y, pl.w, 2)
}

/** 主地面：草皮 + 土层 + 碎石，溪谷段在草皮上加一道浅溪 */
function drawGround(g: Phaser.GameObjects.Graphics, pl: Platform, rng: () => number): void {
  g.fillStyle(SOIL, 1)
  g.fillRect(pl.x, pl.y, pl.w, pl.h)
  g.fillStyle(SOIL_DARK, 1)
  g.fillRect(pl.x, pl.y + 26, pl.w, pl.h - 26)
  g.fillStyle(GRASS_TOP, 1)
  g.fillRect(pl.x, pl.y, pl.w, 8)
  g.fillStyle(0x5d8f49, 1)
  g.fillRect(pl.x, pl.y, pl.w, 3)

  // 土层里的碎石
  for (let x = pl.x; x < pl.x + pl.w; x += 26 + rng() * 40) {
    g.fillStyle(0x574029, 1)
    g.fillCircle(x, pl.y + 14 + rng() * 46, 2 + rng() * 4)
  }

  // 溪谷段：贴着草皮画一道浅溪，读作「趟水走」，不影响碰撞
  const creek = TERRAIN_BANDS.find((b) => b.terrain === 'creek')!
  const from = Math.max(pl.x, creek.from)
  const to = Math.min(pl.x + pl.w, creek.to)
  if (to > from) {
    g.fillStyle(STREAM, 0.55)
    g.fillRect(from, pl.y, to - from, 7)
    g.fillStyle(0xbfe3ef, 0.5)
    for (let i = 0; i < 90; i++) {
      const wx = from + rng() * (to - from)
      g.fillRect(wx, pl.y + 1 + rng() * 4, 8 + rng() * 22, 1)
    }
  }
}

/**
 * 平台按所在地貌段挑材质：竹林坡是土台、溪谷是木栈、古迹是石阶。
 * 段的归属由 x 落在哪个区间决定，不在 MapDef 里加字段——
 * 地貌是纯渲染概念，不该污染服务器也在用的碰撞数据。
 */
export function drawPlatforms(scene: Phaser.Scene, map: MapDef): void {
  const g = scene.add.graphics().setDepth(-10)
  const rng = makeRng(4093)
  const ground = map.platforms[0]

  drawGround(g, ground, rng)

  for (const pl of map.platforms.slice(1)) {
    switch (terrainAt(pl.x)) {
      case 'bamboo':
        dirtLedge(g, pl, rng)
        break
      case 'creek':
        woodDeck(g, pl, ground.y)
        break
      case 'ruins':
        stoneStep(g, pl, rng)
        break
    }
  }
}

export function makeBody(
  scene: Phaser.Scene, w: number, h: number, tint: number,
): Phaser.GameObjects.Rectangle {
  const r = scene.add.rectangle(0, 0, w, h, tint)
  r.setOrigin(0, 0)
  return r
}

export function makeLabel(scene: Phaser.Scene, text: string): Phaser.GameObjects.Text {
  return scene.add
    .text(0, 0, text, { fontSize: '13px', color: '#dfe3ec' })
    .setOrigin(0.5, 1)
}

export function makeHpBar(scene: Phaser.Scene, w: number): Phaser.GameObjects.Graphics {
  const g = scene.add.graphics()
  g.setData('w', w)
  return g
}

export function drawHpBar(
  g: Phaser.GameObjects.Graphics, x: number, y: number, ratio: number,
): void {
  const w = g.getData('w') as number
  g.clear()
  g.fillStyle(0x000000, 0.55)
  g.fillRect(x, y, w, 4)
  g.fillStyle(ratio > 0.3 ? 0x5ad46a : 0xe05252, 1)
  g.fillRect(x, y, w * Math.max(0, Math.min(1, ratio)), 4)
}
