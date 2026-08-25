import type Phaser from 'phaser'
import { DEPTH_UI } from '../ui/hudLayout'
import {
  stickKnob, touchLayout, type TouchButton, type TouchLayout,
} from '../ui/touchLayout'
import { NO_INSETS, type Insets } from '../ui/safeArea'

/**
 * 触屏控件的画面部分。排版全部来自 `ui/touchLayout.ts`（纯函数、可单测），
 * 这里只负责把它画出来。
 *
 * 两条：
 *   1. **半透明**。控件盖在战场上，不透光的话右下角一大块世界就没了。
 *      0.32 的底 + 0.75 的描边是「看得见、又挡不住」的量级。
 *   2. **冷却画成收缩的扇形**，与桌面技能栏（render/skillBar.ts）同一套读法——
 *      同一个信息在两个端上用两种画法，玩家要学两次。
 */

const FILL = 0x11141c
const EDGE = 0x8f97a8
const EDGE_READY = 0xe8c86a
const KNOB = 0xcbd3e6

export interface TouchView {
  /** 每一槽的剩余冷却与总冷却，下标 = 槽位 */
  skillCds: number[]
  skillMax: number[]
  /** 这一槽学会了没有。没学会的画成灰的，而不是干脆不画 —— 位置要稳定 */
  locked: boolean[]
  attackCd: number
  attackMax: number
  /** 脚边有没有能捡的东西。没有就把拾取按钮压暗 */
  canPick: boolean
  /** 正在瞄的槽位，-1 表示没在瞄。瞄准中的那颗高亮 */
  aiming: number
}

export class TouchControls {
  private g: Phaser.GameObjects.Graphics
  private labels: Phaser.GameObjects.Text[] = []
  private layoutCache: TouchLayout
  private slots: number

  constructor(private scene: Phaser.Scene, slotCount: number) {
    this.slots = slotCount
    this.g = scene.add.graphics().setScrollFactor(0).setDepth(DEPTH_UI + 3)
    this.layoutCache = touchLayout(scene.scale.width, scene.scale.height, slotCount)
    for (const b of this.layoutCache.buttons) {
      this.labels.push(scene.add
        .text(b.x, b.y, b.label, {
          fontSize: '15px', color: '#e6e6ea',
          stroke: '#05070b', strokeThickness: 3,
        })
        .setOrigin(0.5, 0.5)
        .setScrollFactor(0)
        .setDepth(DEPTH_UI + 4))
    }
  }

  /** 每帧重算排版。窗口尺寸随时会变（手机转屏、软键盘弹出都会触发） */
  relayout(insets: Insets = NO_INSETS): TouchLayout {
    this.layoutCache = touchLayout(
      this.scene.scale.width, this.scene.scale.height, this.slots, insets,
    )
    this.layoutCache.buttons.forEach((b, i) => this.labels[i]?.setPosition(b.x, b.y))
    return this.layoutCache
  }

  setVisible(v: boolean): void {
    this.g.setVisible(v)
    for (const t of this.labels) t.setVisible(v)
  }

  private button(b: TouchButton, ready: boolean, dim: boolean, hot: boolean): void {
    const g = this.g
    g.fillStyle(FILL, dim ? 0.2 : 0.34)
    g.fillCircle(b.x, b.y, b.r)
    g.lineStyle(2, hot ? EDGE_READY : ready ? EDGE : 0x4d5364, dim ? 0.35 : 0.8)
    g.strokeCircle(b.x, b.y, b.r)
  }

  /**
   * 冷却：从 12 点开始顺时针补一块暗扇形，剩得越多扇形越大。
   * 用 beginPath/arc/fillPath 手写而不是 Graphics.slice —— 和 cursor.ts 的
   * 虚线圈同一套画法，也省掉一个 Phaser 的运行时值
   */
  private cooldown(b: TouchButton, remain: number, max: number): void {
    if (remain <= 0 || max <= 0) return
    const k = Math.min(1, remain / max)
    const a0 = -Math.PI / 2
    const g = this.g
    g.fillStyle(0x05070b, 0.55)
    g.beginPath()
    g.moveTo(b.x, b.y)
    g.arc(b.x, b.y, b.r - 1, a0, a0 + Math.PI * 2 * k, false)
    g.closePath()
    g.fillPath()
  }

  draw(v: TouchView, stick: { ox: number; oy: number; x: number; y: number } | null): void {
    const g = this.g
    g.clear()
    const l = this.layoutCache

    // 摇杆。没按住时在静止位画一个淡圈当提示，按住了就画在手指落下的地方
    const base = stick ? { x: stick.ox, y: stick.oy } : { x: l.stick.x, y: l.stick.y }
    g.fillStyle(FILL, stick ? 0.3 : 0.16)
    g.fillCircle(base.x, base.y, l.stick.r)
    g.lineStyle(2, EDGE, stick ? 0.7 : 0.3)
    g.strokeCircle(base.x, base.y, l.stick.r)
    const knob = stick ? stickKnob(base, stick.x, stick.y) : { dx: 0, dy: 0 }
    g.fillStyle(KNOB, stick ? 0.85 : 0.4)
    g.fillCircle(base.x + knob.dx, base.y + knob.dy, l.stick.r * 0.38)

    for (const b of l.buttons) {
      if (b.slot < 0) {
        const dim = b.id === 'pick' && !v.canPick
        this.button(b, true, dim, false)
        if (b.id === 'atk') this.cooldown(b, v.attackCd, v.attackMax)
        continue
      }
      const locked = v.locked[b.slot] === true
      this.button(b, !locked, locked, v.aiming === b.slot)
      if (!locked) this.cooldown(b, v.skillCds[b.slot] ?? 0, v.skillMax[b.slot] ?? 0)
    }

    this.labels.forEach((t, i) => {
      const b = l.buttons[i]
      if (!b) return
      const off = b.slot >= 0 && v.locked[b.slot] === true
      t.setAlpha(off || (b.id === 'pick' && !v.canPick) ? 0.35 : 1)
    })
  }
}
