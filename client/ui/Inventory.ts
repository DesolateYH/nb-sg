import Phaser from 'phaser'
import { INVENTORY_SLOTS } from '../../shared/constants'
import { itemName } from '../../shared/items'
import type { InventorySlot } from '../../shared/types'

const SLOT_W = 132
const SLOT_H = 26
const PAD = 10

/** F2 呼出的 8 格背包，对应《QQ三国》的物品栏 F2 */
export class InventoryPanel {
  private bg: Phaser.GameObjects.Rectangle
  private title: Phaser.GameObjects.Text
  private rows: Phaser.GameObjects.Text[] = []
  private open = false

  constructor(scene: Phaser.Scene) {
    const w = SLOT_W + PAD * 2
    const h = SLOT_H * INVENTORY_SLOTS + PAD * 2 + 28
    const x = scene.scale.width - w - 16
    const y = 16

    this.bg = scene.add.rectangle(x, y, w, h, 0x11141c, 0.92)
      .setOrigin(0, 0).setScrollFactor(0).setDepth(110)
      .setStrokeStyle(1, 0x3a3f4b)

    this.title = scene.add.text(x + PAD, y + PAD, '', { fontSize: '13px', color: '#e8c86a' })
      .setScrollFactor(0).setDepth(111)

    for (let i = 0; i < INVENTORY_SLOTS; i++) {
      this.rows.push(
        scene.add.text(x + PAD, y + PAD + 28 + i * SLOT_H, '', { fontSize: '12px', color: '#cbd3e6' })
          .setScrollFactor(0).setDepth(111),
      )
    }
    this.setVisible(false)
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
    this.title.setText(`背包（F2）　五铢 ${wuzhu}`)
    for (let i = 0; i < INVENTORY_SLOTS; i++) {
      const s = slots[i]
      this.rows[i].setText(s ? `${i + 1}. ${itemName(s.itemId)} ×${s.count}` : `${i + 1}. —`)
      this.rows[i].setColor(s ? '#cbd3e6' : '#4d5364')
    }
  }
}
