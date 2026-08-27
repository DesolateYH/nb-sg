import type Phaser from 'phaser'
import {
  CENTER_X, CENTER_Y, MAP_H, MAP_W, RING_INNER, RING_MID, RING_OUTER,
} from '../../shared/constants'
import { blocked, ringAt, ringRadiusAt, type MapDef, type Terrain } from '../../shared/map'
import { zoneTitle } from '../ui/zoneBanner'
import { litColor, shade } from './light'
import { depthOf, screenY, Y_SCALE } from './project'
import { softShadow } from './shadow'

/**
 * 界碑 —— 立在两条地带边界上的石碑。
 *
 * 跨带播报那一轮已经在跨过去时报了一句地带名，但那是**事后**的：等你听见
 * 「外环 · 古迹」的时候人已经在里面了。界碑是**事前**的那半句——远远看见
 * 一块碑，就知道再往那边走会换一带。俯视角地图上除了地面颜色以外，
 * 玩家没有任何别的线索能提前读出「前面不一样」。
 *
 * 选址不能手摆。地带边界是不规则的（`ringRadiusAt` 三段正弦叠出来的），
 * 手挑的坐标十有八九落不到边界上；而且碑要避开障碍，也要避开图边。
 * 所以这里按**方位角**取点、沿半径推挤，规则写在代码里，由 tests 断言。
 */

/** 碑占的净空半径。立在断墙中间的碑读作穿模 */
export const STELE_CLEAR = 26

/** 沿半径推挤的步长与上限。推太远就不在边界上了，那块碑立在哪儿都一样 */
const NUDGE_STEP = 10
const NUDGE_MAX = 130

export interface SteleSite {
  x: number
  y: number
  /** 它站在哪条边界上（标称半径），只用于分组与断言 */
  base: number
  /** 方位角，弧度 */
  angle: number
  /** 碑面写的地带 = **往外**那一带。界碑指的是过去之后的地方 */
  terrain: Terrain
}

/**
 * 方位角是手挑的、**刻意不均匀**：等角的四块碑绕着中心村摆一圈，
 * 俯视下读起来是个罗盘，那正是三环地貌当初要避开的「靶心感」。
 * 两条边界的角也错开，免得同一条射线上串着两块碑。
 */
const INNER_ANGLES = [-0.35, 1.15, 2.35, 3.55, 4.9]
const MID_ANGLES = [0.35, 1.75, 2.95, 4.25, 5.6]
/** 第四带那条边界。角度和另两条也错开 —— 同一条射线上不该串着三块碑 */
const OUTER_ANGLES = [0.95, 2.05, 3.15, 4.55, 5.95]

function siteAt(map: MapDef, base: number, angle: number): SteleSite | null {
  const r0 = ringRadiusAt(base, angle)
  const cos = Math.cos(angle)
  const sin = Math.sin(angle)
  // 先往外推再往里推：界碑往外一点更像「关口」，往里挪则容易挤进上一带
  for (let d = 0; d <= NUDGE_MAX; d += NUDGE_STEP) {
    for (const r of d === 0 ? [r0] : [r0 + d, r0 - d]) {
      const x = CENTER_X + cos * r
      const y = CENTER_Y + sin * r
      if (x < STELE_CLEAR * 2 || y < STELE_CLEAR * 2) continue
      if (x > MAP_W - STELE_CLEAR * 2 || y > MAP_H - STELE_CLEAR * 2) continue
      if (blocked(map, x, y, STELE_CLEAR)) continue
      const rOut = r0 + 60
      return {
        x,
        y,
        base,
        angle,
        terrain: ringAt(CENTER_X + cos * rOut, CENTER_Y + sin * rOut),
      }
    }
  }
  return null
}

/** 全部界碑的位置。纯函数、无随机 —— 静态地标不能每局换地方 */
export function steleSites(map: MapDef): SteleSite[] {
  const out: SteleSite[] = []
  for (const [base, angles] of [
    [RING_INNER, INNER_ANGLES], [RING_MID, MID_ANGLES], [RING_OUTER, OUTER_ANGLES],
  ] as const) {
    for (const a of angles) {
      const s = siteAt(map, base, a)
      // 挤不下就整块不要。硬塞一块进障碍里比少一块碑糟得多
      if (!s) continue
      // 和已有的碑挨太近就跳过：两块碑并排立着读作围墙的一段
      if (out.some((o) => Math.hypot(o.x - s.x, o.y - s.y) <= 120)) continue
      out.push(s)
    }
  }
  return out
}

const STONE = 0x8b8474
const STONE_DARK = 0x4f4a41
const MOSS = 0x4f6b3a

/** 碑身。整块立着的石板 + 圆首 + 底座，正面比顶面暗（受光在上） */
function drawStele(g: Phaser.GameObjects.Graphics, sx: number, gy: number): void {
  softShadow(g, sx + 4, gy + 2, 20, 0.3, undefined, 20 * Y_SCALE)

  // 底座：两级台，下宽上窄
  g.fillStyle(STONE_DARK, 1)
  g.fillRect(sx - 19, gy - 7, 38, 7)
  g.fillStyle(litColor(STONE, 0, 0, 0.45), 1)
  g.fillRect(sx - 19, gy - 9.5, 38, 3)
  g.fillStyle(STONE_DARK, 1)
  g.fillRect(sx - 14, gy - 15, 28, 6)
  g.fillStyle(litColor(STONE, 0, 0, 0.45), 1)
  g.fillRect(sx - 14, gy - 17, 28, 2.5)

  // 碑身。左侧留一道亮边，一块平板才立得起来。
  // 正面的对比度取 0.3 而不是 0.45：这个面朝下、完全背光，0.45 会把它压到
  // 和底座一样黑，碑上刻的字就没法读了
  const top = gy - 80
  const faceColor = litColor(STONE, 0, 1, 0.3)
  g.fillStyle(faceColor, 1)
  g.fillRect(sx - 13, top, 26, 63)
  g.fillStyle(shade(STONE, 1.14), 1)
  g.fillRect(sx - 13, top, 5, 63)
  // 圆首
  g.fillStyle(faceColor, 1)
  g.fillCircle(sx, top + 2, 13)
  g.fillStyle(shade(STONE, 1.14), 1)
  g.fillCircle(sx - 4, top - 1, 7)
  // 碑面内框。**要比碑身亮而不是暗**：字是阴刻填朱（暗红），
  // 压在更暗的凹面上等于没刻。亮面 + 暗红字才一眼读得出
  g.fillStyle(shade(STONE, 1.2), 0.9)
  g.fillRect(sx - 9, top + 5, 18, 52)
  g.lineStyle(1, STONE_DARK, 0.5)
  g.strokeRect(sx - 9, top + 5, 18, 52)

  // 苔痕。石作在川东的湿气里长苔是常态，也让每块碑不至于一模一样
  g.fillStyle(MOSS, 0.28)
  g.fillRect(sx - 11, gy - 26, 6, 9)
  g.fillStyle(MOSS, 0.2)
  g.fillRect(sx + 5, top + 30, 6, 7)
}

/**
 * 把全部界碑画出来。每块单独烤一张带深度的贴图（走到碑后面会被挡住），
 * 碑面的字是一个 Text —— Graphics 画不了字。
 */
export function drawSteles(scene: Phaser.Scene, map: MapDef): void {
  const pad = scene.add.graphics()
  for (const s of steleSites(map)) {
    const gy = screenY(s.y)
    pad.clear()
    drawStele(pad, s.x, gy)
    const x = s.x - 30
    const y = gy - 92
    scene.add
      .renderTexture(x, y, 60, 108)
      .setOrigin(0, 0)
      .setDepth(depthOf(s.y) + 0.5)
      .draw(pad, -x, -y)

    // 竖排：碑上的字自古是竖着刻的，而且碑面本来就是窄长的
    const name = zoneTitle(s.terrain).name.split(' · ')[1] ?? ''
    scene.add
      .text(s.x, gy - 72, name.split('').join('\n'), {
        fontSize: '15px', color: '#8c3b2e',
        align: 'center', lineSpacing: 4,
      })
      .setOrigin(0.5, 0)
      .setDepth(depthOf(s.y) + 0.6)
  }
  pad.destroy()
}
