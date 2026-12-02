import type Phaser from 'phaser'
import { NPCS, NPC_RANGE, nearNpc, type NpcDef } from '../../shared/npc'
import { merchantStall, noticeBoard, smithForge } from './props'
import { depthOf, screenY } from './project'
import { npcReadoutLine, preloadNpcReadout } from '../ui/npcReadoutBridge'

/**
 * NPC 层：把 shared/npc.ts 里的那几位画到地图上，并在玩家走近时给一句
 * 「按 E 交易」。
 *
 * 摊子本身是**静态几何**，和场景道具一样烤成一张带深度的贴图（深度取
 * depthOf(地面线)，所以走到摊子背后会被篷布挡住）。每帧变的只有名字牌的
 * 亮度与那句提示要不要显示。
 *
 * 交易半径**不在这里判**，nearNpc 与服务端是同一个函数 —— 客户端只决定
 * 显不显示提示，能不能成交由服务端说了算（见 server/net.ts 的 tradeReady）。
 */

/**
 * 摊子 / 木牌在屏幕上占的方框。**宁可给大**：多出来的是透明像素，只花一点显存；
 * 给小了会把顶檐裁掉一截——悬赏木牌的茅顶最高到 −87，第一版给的 −84 正好切掉
 * 三个像素，截图上看得出来。
 */
const BOUNDS = { left: -56, right: 56, top: -100, bottom: 18 }

function makeRng(seed: number): () => number {
  let s = seed >>> 0
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0
    return s / 4294967296
  }
}

interface NpcView {
  def: NpcDef
  label: Phaser.GameObjects.Text
  hint: Phaser.GameObjects.Text
  /** 走近时那行「江湖读数」，由 client/ui/npcReadoutBridge 现算 */
  readout: Phaser.GameObjects.Text
}

export class NpcLayer {
  private views: NpcView[] = []

  constructor(scene: Phaser.Scene) {
    // 3000 条读数的目录是异步 chunk，进场就开拉；名字牌只等它到货
    void preloadNpcReadout()
    const pad = scene.add.graphics()
    for (const def of NPCS) {
      const sy = screenY(def.y)
      pad.clear()
      const draw = def.kind === 'board' ? noticeBoard
        : def.kind === 'smith' ? smithForge
          : merchantStall
      draw(pad, def.x, sy, makeRng(0x9e3779b9))
      const x = def.x + BOUNDS.left
      const y = sy + BOUNDS.top
      const w = BOUNDS.right - BOUNDS.left
      const h = BOUNDS.bottom - BOUNDS.top
      scene.add
        .renderTexture(x, y, w, h)
        .setOrigin(0, 0)
        // 和角色同一个深度函数，遮挡关系自动正确。+0.5 的理由见 drawScenery
        .setDepth(depthOf(def.y) + 0.5)
        .draw(pad, -x, -y)

      const label = scene.add
        .text(def.x, sy - 92, def.title ? `${def.title} · ${def.name}` : def.name, {
          fontSize: '13px', color: '#ffd479',
          stroke: '#05070b', strokeThickness: 3,
        })
        .setOrigin(0.5, 1)
        .setDepth(depthOf(def.y) + 1)
      const hint = scene.add
        .text(def.x, sy - 76, def.hint, {
          fontSize: '12px', color: '#cfe4ff',
          stroke: '#05070b', strokeThickness: 3,
        })
        .setOrigin(0.5, 1)
        .setDepth(depthOf(def.y) + 1)
        .setVisible(false)
      // 读数摆在提示下面一行。走近才显示；轮换文案由纯函数给，画层不判 id
      const readout = scene.add
        .text(def.x, sy - 58, '', {
          fontSize: '11px', color: '#9ec8ff',
          stroke: '#05070b', strokeThickness: 3,
        })
        .setOrigin(0.5, 1)
        .setDepth(depthOf(def.y) + 1)
        .setVisible(false)
      this.views.push({ def, label, hint, readout })
    }
    pad.destroy()
  }

  /**
   * 玩家动了之后刷新提示。名字牌离得远时压暗 —— 满屏亮黄字会把 NPC 变成路标，
   * 而它只在走近时才有用。
   */
  update(px: number, py: number, nowMs: number): void {
    for (const v of this.views) {
      const near = nearNpc(v.def, px, py)
      v.hint.setVisible(near)
      v.label.setAlpha(near ? 1 : 0.55)
      v.readout.setText(near ? npcReadoutLine(v.def.id, nowMs) : '')
      v.readout.setVisible(near)
    }
  }

  /** 玩家现在站在哪位 NPC 的交易范围里。没有就是 null */
  static nearestTo(px: number, py: number): NpcDef | null {
    let best: NpcDef | null = null
    let bestD = NPC_RANGE
    for (const def of NPCS) {
      const d = Math.hypot(px - def.x, py - def.y)
      if (d <= bestD) {
        bestD = d
        best = def
      }
    }
    return best
  }
}
