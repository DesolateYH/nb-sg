import Phaser from 'phaser'
import { CLASSES, castTimeOf } from '../../shared/classes'
import type { ClassId } from '../../shared/types'

export interface HudView {
  hp: number
  maxHp: number
  level: number
  exp: number
  expNext: number
  wuzhu: number
  hasSkill: boolean
  attackCd: number
  skillCd: number
  castRemain: number
}

const BAR_W = 200
const X = 14

export class Hud {
  private readonly cls: ClassId
  private readonly nickname: string
  private readonly castTime: number

  private title: Phaser.GameObjects.Text
  private bars: Phaser.GameObjects.Graphics
  private hpText: Phaser.GameObjects.Text
  private expText: Phaser.GameObjects.Text
  private wuzhuText: Phaser.GameObjects.Text
  private attackKey: Phaser.GameObjects.Text
  private skillKey: Phaser.GameObjects.Text

  constructor(scene: Phaser.Scene, cls: ClassId, nickname: string) {
    this.cls = cls
    this.nickname = nickname
    this.castTime = castTimeOf(cls)

    const text = (x: number, y: number, size: string, color: string): Phaser.GameObjects.Text =>
      scene.add.text(x, y, '', { fontSize: size, color }).setScrollFactor(0).setDepth(100)

    this.title = text(X, 12, '14px', '#e6e6ea')
    this.bars = scene.add.graphics().setScrollFactor(0).setDepth(100)
    this.hpText = text(X + BAR_W + 10, 32, '12px', '#cfd4e0')
    this.expText = text(X + BAR_W + 10, 50, '12px', '#9aa2b5')
    this.wuzhuText = text(X, 68, '12px', '#e8c86a')
    this.attackKey = text(X, 96, '13px', '#e6e6ea')
    this.skillKey = text(X, 118, '13px', '#e6e6ea')
  }

  update(v: HudView): void {
    const c = CLASSES[this.cls]
    this.title.setText(`${c.name} · ${this.nickname}  Lv.${v.level}`)

    const g = this.bars
    g.clear()

    g.fillStyle(0x000000, 0.5)
    g.fillRect(X, 32, BAR_W, 12)
    g.fillStyle(v.hp / v.maxHp > 0.3 ? 0x5ad46a : 0xe05252, 1)
    g.fillRect(X, 32, BAR_W * Math.max(0, Math.min(1, v.hp / v.maxHp)), 12)

    g.fillStyle(0x000000, 0.5)
    g.fillRect(X, 50, BAR_W, 6)
    g.fillStyle(0x4f9dff, 1)
    g.fillRect(X, 50, BAR_W * Math.min(1, v.exp / v.expNext), 6)

    // 蓄气条：只有阴阳士（狂炎涌，castTime 0.6s）会用到
    if (v.castRemain > 0 && this.castTime > 0) {
      const progress = 1 - v.castRemain / this.castTime
      g.fillStyle(0x000000, 0.5)
      g.fillRect(X, 142, BAR_W, 8)
      g.fillStyle(0xffb03a, 1)
      g.fillRect(X, 142, BAR_W * Math.max(0, Math.min(1, progress)), 8)
    }

    this.hpText.setText(`${v.hp} / ${v.maxHp}`)
    this.expText.setText(`经验 ${v.exp} / ${v.expNext}`)
    this.wuzhuText.setText(`五铢 ${v.wuzhu}`)

    this.attackKey.setText(
      v.attackCd > 0 ? `[右键] ${c.attackName}  ${v.attackCd.toFixed(1)}s` : `[右键] ${c.attackName}`,
    )
    this.attackKey.setColor(v.attackCd > 0 ? '#7b8095' : '#e6e6ea')

    if (!v.hasSkill) {
      this.skillKey.setText(`[Q] ${c.skillName}（未习得，需秘籍）`)
      this.skillKey.setColor('#5b6070')
    } else if (v.skillCd > 0) {
      this.skillKey.setText(`[Q] ${c.skillName}  ${v.skillCd.toFixed(1)}s`)
      this.skillKey.setColor('#7b8095')
    } else {
      this.skillKey.setText(`[Q] ${c.skillName}`)
      this.skillKey.setColor('#ffd479')
    }
  }
}
