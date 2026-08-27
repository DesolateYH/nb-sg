import type Phaser from 'phaser'
import { GATHER_NODES, nearGatherNode, type GatherNode } from '../../shared/gather'
import { Y_SCALE, depthOf, screenY } from './project'
import { softShadow } from './shadow'

/**
 * 采集点层。
 *
 * 四十四处散在四带上，一处一小丛。和 NpcLayer / WaystationLayer 同一套路，
 * 但**不烤成贴图**：这一层要能在「长着 / 收完了」两个状态之间切，
 * 而烤好的贴图改不了。所以四十四处共用一块常驻 Graphics，每帧重画。
 *
 * 每帧重画四十四丛草的代价：一丛七八条指令，全图不到四百条 ——
 * 和地被物那上万条比可以忽略，而且**屏幕外的直接跳过**。
 *
 * 收完的那几处画成一个浅坑（不是什么都不画）：什么都不画的话玩家会以为
 * 自己记错了位置，而一个坑说的是「这儿有，等一会儿」。
 */

/** 四种采集物各自的画法。形要能一眼分出，色号与掉落图标那边保持一致 */
const STYLE: Record<string, { color: number; dark: number; shape: 'shoot' | 'reed' | 'jade' | 'ore' }> = {
  zhusun: { color: 0xc8d47a, dark: 0x7d8f45, shape: 'shoot' },
  lugen: { color: 0xd9e0c8, dark: 0x8f9a76, shape: 'reed' },
  canyu: { color: 0x8fa89a, dark: 0x5c7166, shape: 'jade' },
  chitiekuang: { color: 0xa55b40, dark: 0x6b3628, shape: 'ore' },
}

function drawOne(
  g: Phaser.GameObjects.Graphics, n: GatherNode, ready: boolean, near: boolean,
): void {
  const sx = n.x
  const sy = screenY(n.y)
  if (!ready) {
    // 收完了：一个浅坑 + 一点翻起来的土。**不是什么都不画** ——
    // 什么都不画的话玩家会以为自己记错了位置
    g.fillStyle(0x000000, 0.22)
    g.fillEllipse(sx, sy, 22, 22 * Y_SCALE)
    g.fillStyle(0x6b5a42, 0.5)
    g.fillEllipse(sx - 6, sy - 2, 9, 9 * Y_SCALE)
    g.fillEllipse(sx + 7, sy + 1, 7, 7 * Y_SCALE)
    return
  }
  softShadow(g, sx + 1, sy, 9, 0.26, 3)
  const st = STYLE[n.item]
  // 走近时提亮一档：告诉玩家「就是这一丛」
  const a = near ? 1 : 0.9
  switch (st.shape) {
    case 'shoot': {
      // 竹笋：三个从地里冒出来的尖锥，外皮一层层裹着
      for (const [dx, h] of [[-7, 14], [0, 20], [6, 12]] as const) {
        g.fillStyle(st.dark, a)
        g.fillTriangle(sx + dx - 5, sy, sx + dx + 5, sy, sx + dx, sy - h)
        g.fillStyle(st.color, a)
        g.fillTriangle(sx + dx - 3, sy - 1, sx + dx + 2, sy - 1, sx + dx, sy - h + 2)
        g.lineStyle(1, st.dark, a * 0.8)
        g.lineBetween(sx + dx - 3.5, sy - h * 0.4, sx + dx + 3.5, sy - h * 0.45)
      }
      break
    }
    case 'reed': {
      // 芦根：几根细长的杆，顶上带穗
      for (const [dx, h] of [[-6, 22], [0, 28], [6, 24], [11, 18]] as const) {
        g.lineStyle(1.6, st.dark, a)
        g.lineBetween(sx + dx, sy, sx + dx + 2, sy - h)
        g.fillStyle(st.color, a)
        g.fillEllipse(sx + dx + 2, sy - h - 2, 4, 8)
      }
      break
    }
    case 'jade': {
      // 残玉：半埋在土里的一块玉，露出带缺口的弧
      g.fillStyle(0x4a4034, a * 0.8)
      g.fillEllipse(sx, sy, 24, 24 * Y_SCALE)
      g.fillStyle(st.dark, a)
      g.fillEllipse(sx, sy - 4, 18, 15)
      g.fillStyle(st.color, a)
      g.fillEllipse(sx - 1, sy - 5, 14, 11)
      g.fillStyle(0x2a2f34, a * 0.7)
      g.fillEllipse(sx, sy - 5, 4, 4)
      break
    }
    default: {
      // 赤铁矿：一堆带棱的石块，其中一两块露出矿脉
      for (const [dx, dy, r] of [[-8, 2, 9], [4, -2, 11], [10, 4, 7]] as const) {
        g.fillStyle(st.dark, a)
        g.fillEllipse(sx + dx, sy + dy, r * 2, r * 1.5)
        g.fillStyle(st.color, a)
        g.fillEllipse(sx + dx - 1, sy + dy - 2, r * 1.3, r)
      }
      g.lineStyle(1.2, 0xe0a05a, a * 0.9)
      g.lineBetween(sx + 1, sy + 1, sx + 8, sy - 4)
      break
    }
  }
}

/**
 * 画一帧。`gathered` 是快照里那份「正在冷却」的 id 集合 ——
 * 默认全长着，收到谁在冷却就把谁画成坑。
 *
 * `visible` 由调用方给（摄像机剔除）：屏幕外的一处指令都不发。
 */
export function drawGatherNodes(
  g: Phaser.GameObjects.Graphics,
  gathered: Set<string>, px: number, py: number,
  visible: (x: number, y: number) => boolean,
): GatherNode | null {
  g.clear()
  const here = nearGatherNode(px, py)
  for (const n of GATHER_NODES) {
    if (!visible(n.x, n.y)) continue
    // 深度这一层是整块给的，所以不做逐处排序：采集点都很矮，
    // 站在一丛笋「后面」被它挡住反而是错的
    drawOne(g, n, !gathered.has(n.id), here?.id === n.id)
  }
  // 返回脚下这一处，让调用方把「按 E 收」那句提示挂上去
  return here
}

/** 这一层该画在什么深度上。贴地、压在角色之下 */
export const GATHER_DEPTH = depthOf(0) - 2
