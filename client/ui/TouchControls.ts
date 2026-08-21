import Phaser from 'phaser'
import type { Touch } from '../input/Touch'
import { effectiveUiScale, type ButtonId } from './layout'

export interface ControlsView {
  attackName: string
  attackCd: number
  skillName: string
  skillCd: number
  hasSkill: boolean
  medicineCount: number
  pickupAvailable: boolean
}

/** 摇杆底座与帽子的半径基准（ui = 1 时） */
const STICK_BASE_R = 52
const STICK_CAP_R = 22

/**
 * 摇杆与按钮的**绘制**。命中测试不在这里——那是 Touch 层的事，
 * 位置来自 layout.ts 的 buttonLayout（经 Touch.rects 取），
 * 所以改按钮位置只动 layout.ts 一处，画的和点的不会跑偏。
 */
export class TouchControls {
  private g: Phaser.GameObjects.Graphics
  private labels = new Map<ButtonId, Phaser.GameObjects.Text>()
  private ui = 1

  constructor(private scene: Phaser.Scene, private touch: Touch) {
    this.g = scene.add.graphics().setScrollFactor(0).setDepth(130)
    this.layout()
  }

  layout(): void {
    const v = { w: this.scene.scale.width, h: this.scene.scale.height }
    this.ui = effectiveUiScale(v, true)
    for (const b of this.touch.rects) {
      let t = this.labels.get(b.id)
      if (!t) {
        t = this.scene.add.text(0, 0, '', { color: '#e6e6ea' })
          .setOrigin(0.5).setScrollFactor(0).setDepth(131)
        this.labels.set(b.id, t)
      }
      t.setPosition(b.cx, b.cy).setFontSize(`${Math.max(10, Math.round(12 * this.ui))}px`)
    }
  }

  update(view: ControlsView): void {
    const g = this.g
    g.clear()

    // 摇杆：只在按住时画，原点在按下处
    const st = this.touch.stickView
    if (st) {
      const base = Math.round(STICK_BASE_R * this.ui)
      const cap = Math.round(STICK_CAP_R * this.ui)
      g.fillStyle(0x000000, 0.28)
      g.fillCircle(st.ox, st.oy, base)
      g.lineStyle(2, 0x8b90a0, 0.7)
      g.strokeCircle(st.ox, st.oy, base)
      g.fillStyle(0x4f9dff, 0.85)
      g.fillCircle(st.ox + st.dx, st.oy + st.dy, cap)
    }

    for (const b of this.touch.rects) {
      const label = this.labels.get(b.id)
      if (b.id === 'pickup' && !view.pickupAvailable) {
        label?.setVisible(false)
        continue
      }
      const dim = (b.id === 'attack' && view.attackCd > 0)
        || (b.id === 'skill' && (view.skillCd > 0 || !view.hasSkill))
        || (b.id === 'medicine' && view.medicineCount === 0)
      g.fillStyle(0x11141c, dim ? 0.5 : 0.78)
      g.fillCircle(b.cx, b.cy, b.r)
      g.lineStyle(2, dim ? 0x3a3f4b : 0x4f9dff, 0.9)
      g.strokeCircle(b.cx, b.cy, b.r)

      label?.setVisible(true)
      label?.setText(labelOf(b.id, view))
      label?.setColor(dim ? '#7b8095' : '#e6e6ea')
    }
  }
}

/**
 * 按钮上的字。冷却中显示剩余秒数而不是招式名——
 * 手机上按钮小，秒数比名字有用。
 */
function labelOf(id: ButtonId, v: ControlsView): string {
  switch (id) {
    case 'attack':
      return v.attackCd > 0 ? v.attackCd.toFixed(1) : v.attackName
    case 'skill':
      if (!v.hasSkill) return '未习得'
      return v.skillCd > 0 ? v.skillCd.toFixed(1) : v.skillName
    case 'medicine':
      return `药 ${v.medicineCount}`
    case 'pickup':
      return '拾取'
    case 'bag':
      return '包'
    case 'chat':
      return '话'
  }
}
