import Phaser from 'phaser'
import { INVENTORY_SLOTS } from '../../shared/constants'
import { itemName } from '../../shared/items'
import type { InventorySlot } from '../../shared/types'
import { effectiveUiScale, isNarrow, isTouchDevice } from './layout'

const SLOT_W = 132
const SLOT_H = 26
const PAD = 10
/** 标题与第一格之间留的高度 */
const HEAD_H = 28
/** 非窄屏时距右上角的留白 */
const EDGE = 16

/** F2 / 包按钮呼出的 8 格背包，对应《QQ三国》的物品栏 F2 */
export class InventoryPanel {
  private readonly scene: Phaser.Scene
  private bg: Phaser.GameObjects.Rectangle
  private title: Phaser.GameObjects.Text
  private rows: Phaser.GameObjects.Text[] = []
  private open = false
  /** 触屏端标题里不提 F2 —— 手机上没有那个键 */
  private readonly openHint: string

  constructor(scene: Phaser.Scene) {
    this.scene = scene
    this.openHint = isTouchDevice() ? '背包' : '背包（F2）'

    this.bg = scene.add.rectangle(0, 0, 10, 10, 0x11141c, 0.92)
      .setOrigin(0, 0).setScrollFactor(0).setDepth(110)
      .setStrokeStyle(1, 0x3a3f4b)

    this.title = scene.add.text(0, 0, '', { color: '#e8c86a' })
      .setScrollFactor(0).setDepth(111)

    for (let i = 0; i < INVENTORY_SLOTS; i++) {
      this.rows.push(
        scene.add.text(0, 0, '', { color: '#cbd3e6' }).setScrollFactor(0).setDepth(111),
      )
    }
    this.layout()
    this.setVisible(false)
  }

  /**
   * 按视口重排。
   *
   * 窄屏改成**居中浮层**：原来的 `scale.width - w - 16` 在 390 宽的屏上
   * 会把面板直接压在右下角的普攻按钮上。
   */
  layout(): void {
    const v = { w: this.scene.scale.width, h: this.scene.scale.height }
    const ui = effectiveUiScale(v, isTouchDevice())
    const s = (n: number): number => Math.round(n * ui)

    const w = s(SLOT_W + PAD * 2)
    const h = s(SLOT_H * INVENTORY_SLOTS + PAD * 2 + HEAD_H)
    const narrow = isNarrow(v)
    const x = narrow ? Math.round((v.w - w) / 2) : v.w - w - EDGE
    const y = narrow ? Math.round((v.h - h) / 2) : EDGE

    this.bg.setPosition(x, y).setSize(w, h)
    this.title.setPosition(x + s(PAD), y + s(PAD)).setFontSize(`${s(13)}px`)
    this.rows.forEach((r, i) => {
      r.setPosition(x + s(PAD), y + s(PAD + HEAD_H + i * SLOT_H)).setFontSize(`${s(12)}px`)
    })
  }

  get isOpen(): boolean {
    return this.open
  }

  toggle(): void {
    this.open = !this.open
    this.setVisible(this.open)
  }

  private setVisible(v: boolean): void {
    this.bg.setVisible(v)
    this.title.setVisible(v)
    for (const r of this.rows) r.setVisible(v)
  }

  update(slots: InventorySlot[], wuzhu: number): void {
    if (!this.open) return
    this.title.setText(`${this.openHint}　五铢 ${wuzhu}`)
    for (let i = 0; i < INVENTORY_SLOTS; i++) {
      const s = slots[i]
      this.rows[i].setText(s ? `${i + 1}. ${itemName(s.itemId)} ×${s.count}` : `${i + 1}. —`)
      this.rows[i].setColor(s ? '#cbd3e6' : '#4d5364')
    }
  }
}
