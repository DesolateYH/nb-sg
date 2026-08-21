import Phaser from 'phaser'
import { CLASSES, castTimeOf } from '../../shared/classes'
import type { ClassId } from '../../shared/types'
import { effectiveUiScale, isTouchDevice } from './layout'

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

/** 桌面端 1:1 的基准尺寸。触屏端整体乘 effectiveUiScale */
const BAR_W = 200
const X = 14
const Y_TITLE = 12
const Y_HP = 32
const Y_EXP = 50
const Y_WUZHU = 68
const Y_ATTACK = 96
const Y_SKILL = 118
const Y_CAST = 142
const H_HP = 12
const H_EXP = 6
const H_CAST = 8

export class Hud {
  private readonly scene: Phaser.Scene
  private readonly cls: ClassId
  private readonly nickname: string
  private readonly castTime: number
  /**
   * 触屏端不显示「[右键] 招式名 / [Q] 招式名」这两行：
   * 招式名与冷却已经写在触屏按钮上了，重复一遍纯占地方——
   * 而且 390 宽的屏上「剑荡八荒（未习得，需秘籍）」这行会直接溢出画面。
   */
  private readonly showKeyHints: boolean

  /** 当前生效的缩放，由 layout() 写入；桌面端恒为 1 */
  private ui = 1

  private title: Phaser.GameObjects.Text
  private bars: Phaser.GameObjects.Graphics
  private hpText: Phaser.GameObjects.Text
  private expText: Phaser.GameObjects.Text
  private wuzhuText: Phaser.GameObjects.Text
  private attackKey: Phaser.GameObjects.Text
  private skillKey: Phaser.GameObjects.Text

  constructor(scene: Phaser.Scene, cls: ClassId, nickname: string) {
    this.scene = scene
    this.cls = cls
    this.nickname = nickname
    this.castTime = castTimeOf(cls)
    this.showKeyHints = !isTouchDevice()

    const text = (color: string): Phaser.GameObjects.Text =>
      scene.add.text(0, 0, '', { color }).setScrollFactor(0).setDepth(100)

    this.title = text('#e6e6ea')
    this.bars = scene.add.graphics().setScrollFactor(0).setDepth(100)
    this.hpText = text('#cfd4e0')
    this.expText = text('#9aa2b5')
    this.wuzhuText = text('#e8c86a')
    this.attackKey = text('#e6e6ea')
    this.skillKey = text('#e6e6ea')
    this.attackKey.setVisible(this.showKeyHints)
    this.skillKey.setVisible(this.showKeyHints)

    this.layout()
  }

  /**
   * 按视口重排。由 UiScene 在 scale resize 时调用——
   * 手机转屏、软键盘弹出都会触发。
   */
  layout(): void {
    const v = { w: this.scene.scale.width, h: this.scene.scale.height }
    this.ui = effectiveUiScale(v, isTouchDevice())
    const s = (n: number): number => Math.round(n * this.ui)
    const px = (n: number): string => `${s(n)}px`

    this.title.setPosition(s(X), s(Y_TITLE)).setFontSize(px(14))
    this.hpText.setPosition(s(X + BAR_W + 10), s(Y_HP)).setFontSize(px(12))
    this.expText.setPosition(s(X + BAR_W + 10), s(Y_EXP)).setFontSize(px(12))
    this.wuzhuText.setPosition(s(X), s(Y_WUZHU)).setFontSize(px(12))
    this.attackKey.setPosition(s(X), s(Y_ATTACK)).setFontSize(px(13))
    this.skillKey.setPosition(s(X), s(Y_SKILL)).setFontSize(px(13))
  }

  update(v: HudView): void {
    const c = CLASSES[this.cls]
    const s = (n: number): number => Math.round(n * this.ui)
    this.title.setText(`${c.name} · ${this.nickname}  Lv.${v.level}`)

    const g = this.bars
    g.clear()

    g.fillStyle(0x000000, 0.5)
    g.fillRect(s(X), s(Y_HP), s(BAR_W), s(H_HP))
    g.fillStyle(v.hp / v.maxHp > 0.3 ? 0x5ad46a : 0xe05252, 1)
    g.fillRect(s(X), s(Y_HP), s(BAR_W) * Math.max(0, Math.min(1, v.hp / v.maxHp)), s(H_HP))

    g.fillStyle(0x000000, 0.5)
    g.fillRect(s(X), s(Y_EXP), s(BAR_W), s(H_EXP))
    g.fillStyle(0x4f9dff, 1)
    g.fillRect(s(X), s(Y_EXP), s(BAR_W) * Math.min(1, v.exp / v.expNext), s(H_EXP))

    // 蓄气条：只有阴阳士（狂炎涌，castTime 0.6s）会用到
    if (v.castRemain > 0 && this.castTime > 0) {
      const progress = 1 - v.castRemain / this.castTime
      g.fillStyle(0x000000, 0.5)
      g.fillRect(s(X), s(Y_CAST), s(BAR_W), s(H_CAST))
      g.fillStyle(0xffb03a, 1)
      g.fillRect(s(X), s(Y_CAST), s(BAR_W) * Math.max(0, Math.min(1, progress)), s(H_CAST))
    }

    this.hpText.setText(`${v.hp} / ${v.maxHp}`)
    this.expText.setText(`经验 ${v.exp} / ${v.expNext}`)
    this.wuzhuText.setText(`五铢 ${v.wuzhu}`)

    if (!this.showKeyHints) return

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
