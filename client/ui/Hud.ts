import Phaser from 'phaser'
import { CLASSES, castTimeOf } from '../../shared/classes'
import {
  drawSkillBar, makeSkillBar, skillBarSlots, SLOT_H, type SkillBarGfx,
} from '../render/skillBar'
import type { ClassId } from '../../shared/types'

export interface HudView {
  hp: number
  maxHp: number
  level: number
  exp: number
  expNext: number
  wuzhu: number
  attackCd: number
  /** 每招各自的冷却剩余，下标 = 技能栏槽位 */
  skillCds: number[]
  castRemain: number
  /** 正在蓄气的槽位，没在蓄气是 -1。蓄气条要按那一招的 castTime 归一化 */
  castSlot: number
}

const BAR_W = 200
const X = 14
/** 技能栏离屏幕底边多远 */
const SKILL_BAR_BOTTOM = 64

export class Hud {
  private readonly cls: ClassId
  private readonly nickname: string
  private readonly screenW: number
  private readonly screenH: number

  private title: Phaser.GameObjects.Text
  private bars: Phaser.GameObjects.Graphics
  private hpText: Phaser.GameObjects.Text
  private expText: Phaser.GameObjects.Text
  private wuzhuText: Phaser.GameObjects.Text
  private attackKey: Phaser.GameObjects.Text
  private skillBar: SkillBarGfx

  constructor(scene: Phaser.Scene, cls: ClassId, nickname: string) {
    this.cls = cls
    this.nickname = nickname
    this.screenW = scene.scale.width
    this.screenH = scene.scale.height

    const text = (x: number, y: number, size: string, color: string): Phaser.GameObjects.Text =>
      scene.add.text(x, y, '', { fontSize: size, color }).setScrollFactor(0).setDepth(100)

    this.title = text(X, 12, '14px', '#e6e6ea')
    this.bars = scene.add.graphics().setScrollFactor(0).setDepth(100)
    this.hpText = text(X + BAR_W + 10, 32, '12px', '#cfd4e0')
    this.expText = text(X + BAR_W + 10, 50, '12px', '#9aa2b5')
    this.wuzhuText = text(X, 68, '12px', '#e8c86a')
    this.attackKey = text(X, 96, '13px', '#e6e6ea')
    // 技能栏的格子数由职业决定，一次建好；唤灵只有 3 格
    this.skillBar = makeSkillBar(scene, CLASSES[cls].moves.length)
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

    // 蓄气条。**castTime 按当前蓄的那一槽现取**——第 2 轮之前只有狂炎涌会蓄气，
    // 构造时取一次就够；现在阴阳士七招全蓄气、仙术士寒冰刺也蓄，各自时长不同
    const castTime = castTimeOf(this.cls, v.castSlot)
    if (v.castRemain > 0 && castTime > 0) {
      const progress = 1 - v.castRemain / castTime
      g.fillStyle(0x000000, 0.5)
      g.fillRect(X, 118, BAR_W, 8)
      g.fillStyle(0xffb03a, 1)
      g.fillRect(X, 118, BAR_W * Math.max(0, Math.min(1, progress)), 8)
    }

    this.hpText.setText(`${v.hp} / ${v.maxHp}`)
    this.expText.setText(`经验 ${v.exp} / ${v.expNext}`)
    this.wuzhuText.setText(`五铢 ${v.wuzhu}`)

    this.attackKey.setText(
      v.attackCd > 0
        ? `[右键] ${c.attack.name}  ${v.attackCd.toFixed(1)}s`
        : `[右键] ${c.attack.name}`,
    )
    this.attackKey.setColor(v.attackCd > 0 ? '#7b8095' : '#e6e6ea')

    drawSkillBar(
      this.skillBar, this.screenW, this.screenH - SKILL_BAR_BOTTOM - SLOT_H,
      skillBarSlots(this.cls, v.level, v.skillCds, v.castRemain, v.castSlot),
    )
  }
}
