import type Phaser from 'phaser'
import {
  CENTER_X, CENTER_Y, MAP_H, MAP_W, RING_INNER, RING_MID, RING_OUTER,
} from '../../shared/constants'
import { ringBoundary, type MapDef } from '../../shared/map'
import { WAYSTATIONS } from '../../shared/waystation'
import type { Rect } from '../ui/hudLayout'
import { minimapGridLines } from '../ui/minimapGrid'

/**
 * 小地图。
 *
 * 谷壁那一轮把「世界的边」画出来了，但那只在**贴着边站着**的时候看得见。
 * 站在中心村时玩家仍然不知道自己离哪条边近、外环还有多大、刚才那只怪在
 * 哪个方位。俯视角地图没有小地图，等于每次都得靠走一遍来记路。
 *
 * 三条规矩：
 *   1. **不压 Y_SCALE。** 小地图是正投影的平面图。压了的话正方形的巴郡东郊
 *      会画成扁的，而玩家要用它读的正是「离哪条边近」。
 *   2. **地带轮廓走 ringBoundary**，与 Backdrop 同一条曲线。自己画三个同心圆
 *      的话，小地图上的地带边界和脚下的地面对不上。
 *   3. 静态的一层（地带 + 障碍 + 边框）只烤一次；每帧重画的只有那几个点。
 */

/** 世界坐标 → 小地图局部坐标（0..size）。正投影，两轴同一个比例 */
export function worldToMini(wx: number, wy: number, size: number): { x: number; y: number } {
  if (!Number.isFinite(wx) || !Number.isFinite(wy) || !Number.isFinite(size)) {
    return { x: 0, y: 0 }
  }
  return { x: (wx / MAP_W) * size, y: (wy / MAP_H) * size }
}

/**
 * 小地图上一个点的屏幕位置。**先把世界坐标夹进地图方框再投影**。
 *
 * worldToMini 是纯正投影：越界坐标会原样映射出方框，而怪/玩家/掉落的世界
 * 坐标来自快照与插值，贴边外推或坏快照有可能给出 [0, MAP] 之外的数 —— 那个
 * 点会画到小地图外面，压到左上角的 HUD 面板或飞出屏幕。夹取只动越界点，
 * 图内的点一个像素都不挪（worldToMini 的四角契约不变）。
 */
export function miniBlipPoint(x: number, y: number, rect: Rect): { x: number; y: number } {
  const rx = Number.isFinite(rect.x) ? rect.x : 0
  const ry = Number.isFinite(rect.y) ? rect.y : 0
  const size = Number.isFinite(rect.w) ? rect.w : 0
  const wx = Number.isFinite(x) ? Math.min(MAP_W, Math.max(0, x)) : 0
  const wy = Number.isFinite(y) ? Math.min(MAP_H, Math.max(0, y)) : 0
  const p = worldToMini(wx, wy, size)
  return { x: rx + p.x, y: ry + p.y }
}

// 底色比 Backdrop 那一套压暗、去饱和：小地图上要压一层点，
// 底子太鲜艳的话红点绿点全糊在里面
const BG_SCREE = 0x33383a
const BG_RUINS = 0x4b4840
const BG_CREEK = 0x6b5f43
const BG_BAMBOO = 0x39542a
const OBSTACLE = 0x23252a
/** 边框用谷壁的石色 —— 小地图的那条边就是世界的那条边，用同一个色是提示 */
const FRAME = 0x8a8272
const FRAME_DARK = 0x14161a

const SELF = 0xffe97a
const REMOTE = 0x6fd0ff
/**
 * 队友。**必须和路人分色**：小地图上一堆一样的蓝点时，「哪个是我队友」
 * 只能靠记方位，而组队最常问的问题正是「队友在哪」。
 */
const MATE = 0x7bf5a8
const MOB = 0xe0563c
const DROP = 0xf0c860
const VILLAGE = 0xe8e2d0
/** 驿站。用幡的那个暖黄，和世界里那面幡是同一个色 —— 两处对得上才认得出 */
const STATION = 0xe0a53c

/** 一个要画在小地图上的点 */
export interface MiniBlip {
  x: number
  y: number
  kind: 'self' | 'player' | 'mate' | 'mob' | 'drop'
  /** 只有 self 用：朝向弧度，画一根指向前方的短须 */
  facing?: number
}

function poly(pts: { x: number; y: number }[], size: number): { x: number; y: number }[] {
  return pts.map((p) => worldToMini(p.x, p.y, size))
}

/**
 * 静态那一层：三环底色 + 障碍 + 边框。烤成一张贴图，之后每帧零开销。
 * 返回的贴图原点在左上，位置由调用方按 minimapRect 每帧设定
 * （窗口一变宽它就要跟着往右挪）。
 */
export function bakeMinimap(
  scene: Phaser.Scene, map: MapDef, size: number,
): Phaser.GameObjects.RenderTexture {
  const g = scene.add.graphics()
  const k = size / MAP_W

  // 最外那一带铺满，里面三带一层层盖上去
  g.fillStyle(BG_SCREE, 1)
  g.fillRect(0, 0, size, size)
  g.fillStyle(BG_RUINS, 1)
  g.fillPoints(poly(ringBoundary(RING_OUTER), size) as never[], true)
  g.fillStyle(BG_CREEK, 1)
  g.fillPoints(poly(ringBoundary(RING_MID), size) as never[], true)
  g.fillStyle(BG_BAMBOO, 1)
  g.fillPoints(poly(ringBoundary(RING_INNER), size) as never[], true)

  // 障碍。按同一个比例缩，圆的还是圆的、方的还是方的——
  // 小地图上一块断墙就是几个像素，形状对不对无所谓，**有没有**才是信息
  g.fillStyle(OBSTACLE, 0.85)
  for (const o of map.obstacles) {
    if (o.shape === 'rect') {
      g.fillRect(o.x * k, o.y * k, Math.max(1, o.w * k), Math.max(1, o.h * k))
      continue
    }
    g.fillCircle(o.x * k, o.y * k, Math.max(0.8, o.r * k))
  }

  // 中心村：一个小方块。玩家读小地图第一件事是「我离家多远」
  const c = worldToMini(CENTER_X, CENTER_Y, size)
  g.fillStyle(VILLAGE, 0.9)
  g.fillRect(c.x - 3, c.y - 3, 6, 6)

  // 驿站：九个小菱形。**进静态层**——它们一步都不会动，没有理由每帧重画。
  // 画成菱形而不是圆点，是为了和每帧那层的怪 / 队友圆点分得开：
  // 小地图上颜色能区分的档位很少，形状是另一条通道
  for (const w of WAYSTATIONS) {
    const p = worldToMini(w.x, w.y, size)
    g.fillStyle(0x000000, 0.5)
    g.fillPoints([
      { x: p.x, y: p.y - 4 }, { x: p.x + 4, y: p.y },
      { x: p.x, y: p.y + 4 }, { x: p.x - 4, y: p.y },
    ] as never[], true)
    g.fillStyle(STATION, 1)
    g.fillPoints([
      { x: p.x, y: p.y - 2.6 }, { x: p.x + 2.6, y: p.y },
      { x: p.x, y: p.y + 2.6 }, { x: p.x - 2.6, y: p.y },
    ] as never[], true)
  }

  // 方格线：与世界地图的 A1-H8 同一套分隔。进静态层，地图不动它就不动
  const grid = minimapGridLines({ x: 0, y: 0, w: size, h: size })
  g.lineStyle(1, 0xd8cfa8, 0.16)
  for (const x of grid.xs) g.lineBetween(x, 0, x, size)
  for (const y of grid.ys) g.lineBetween(0, y, size, y)

  // 边框。外层暗、内层亮，两层才压得住底下的地形色
  g.lineStyle(3, FRAME_DARK, 0.9)
  g.strokeRect(1.5, 1.5, size - 3, size - 3)
  g.lineStyle(1, FRAME, 0.9)
  g.strokeRect(2.5, 2.5, size - 5, size - 5)

  const rt = scene.add.renderTexture(0, 0, size, size).setOrigin(0, 0)
  rt.draw(g)
  g.destroy()
  return rt
}

/** 一个带黑边的点。小地图底色深浅不一，没有黑边的点在浅色地带上会糊掉 */
function blip(
  g: Phaser.GameObjects.Graphics, x: number, y: number, r: number, color: number,
): void {
  g.fillStyle(0x000000, 0.55)
  g.fillCircle(x, y, r + 1.2)
  g.fillStyle(color, 1)
  g.fillCircle(x, y, r)
}

/**
 * 每帧重画的那一层。`rect` 是小地图在屏幕上的位置，blip 坐标是世界坐标。
 *
 * 自己那个点画在**最后**：小地图上点会挤在一起，被一只怪盖住自己的位置
 * 是这块 UI 唯一不能出的错。
 */
export function drawMinimapBlips(
  g: Phaser.GameObjects.Graphics, rect: Rect, blips: MiniBlip[],
): void {
  g.clear()
  const at = (b: MiniBlip): { x: number; y: number } => miniBlipPoint(b.x, b.y, rect)

  // 主循环已经逐项走过全部 blips，顺手记下 self 那一项，
  // 不再为它单独做一次全表 find（每帧每客户端都跑）。
  let me: MiniBlip | null = null
  for (const b of blips) {
    if (b.kind === 'self') {
      // find 取的是第一个匹配的 self，这里同样只在第一次记录
      if (me === null) me = b
      continue
    }
    const p = at(b)
    if (b.kind === 'drop') {
      g.fillStyle(DROP, 0.9)
      g.fillRect(p.x - 1, p.y - 1, 2, 2)
      continue
    }
    const color = b.kind === 'mob' ? MOB : b.kind === 'mate' ? MATE : REMOTE
    blip(g, p.x, p.y, b.kind === 'mob' ? 2.2 : 2.6, color)
  }

  if (!me) return
  const p = at(me)
  if (me.facing !== undefined) {
    // 朝向须。俯视角下没有它就只是个点，读不出「我正朝哪边走」
    g.lineStyle(2, 0x000000, 0.55)
    g.lineBetween(p.x, p.y, p.x + Math.cos(me.facing) * 8, p.y + Math.sin(me.facing) * 8)
    g.lineStyle(1.4, SELF, 1)
    g.lineBetween(p.x, p.y, p.x + Math.cos(me.facing) * 8, p.y + Math.sin(me.facing) * 8)
  }
  blip(g, p.x, p.y, 3, SELF)
}


/** 小地图缩放：把整张图放进视口，避免只显示左上角一块 */
export function minimapScale(viewW: number, viewH: number, mapW: number, mapH: number): number {
  const vw = Number.isFinite(viewW) && viewW > 0 ? viewW : 0
  const vh = Number.isFinite(viewH) && viewH > 0 ? viewH : 0
  const mw = Number.isFinite(mapW) && mapW > 0 ? mapW : 1
  const mh = Number.isFinite(mapH) && mapH > 0 ? mapH : 1
  const denom = Math.max(mw, mh)
  if (denom <= 0) return 0
  return Math.min(vw, vh) / denom
}
