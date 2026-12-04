import Phaser from 'phaser'
import { CLASSES, castTimeOf } from '../../shared/classes'
import { levelProgress } from '../../shared/constants'
import { drawHpBar } from '../render/hpbar'
import { mix, shade } from '../render/light'
import {
  drawSkillBar, makeSkillBar, skillBarSlots, SLOT_H, type SkillBarGfx,
} from '../render/skillBar'
import type { ClassId } from '../../shared/types'
import {
  ATTACK, CAST, DEPTH_UI, EXP, EXP_TEXT, HP, HP_TEXT, LEVEL_RIGHT, PANEL,
  SKILL_BAR_BOTTOM, TIP_LINE, TITLE, WUZHU, attackKeyLabel, castBarLabel, castRemainText,
  hpPercentText, targetLabel,
} from './hudLayout'
import { NO_INSETS, type Insets } from './safeArea'
import { displayInt, hudReadout } from './hudTween'
import { groupedCount, groupedPair } from './hudCount'
import { targetReadout } from './hudTargetRead'
import { TIPS } from './tipCatalog'
import { tipIndexAt } from './tipRotate'
import { relevantTips } from './tipRelevance'
import { respawnText } from './hudRespawn'
import { lowHpHint } from './tipLowHp'
import { TARGET_NAME_UNITS, fitLabel, hudTitleText } from './hudLabelFit'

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
  /** 当前锁定的目标名，没锁是 null。面板右下角那行「→ 目标」用它 */
  targetName: string | null
  /** 目标当前血量与上限，没有目标时传 0。面板那行写剩余百分比用 */
  targetHp: number
  targetMaxHp: number
  /** 是否倒下，与复活倒计时（秒）。倒下时小贴士那一行改印复活读数 */
  dead: boolean
  respawn: number
  /** 背包里金创药的件数。血量偏低时那一行据此指向「用药」还是「脱战回血」 */
  medicine: number
}

/**
 * 屏幕左上那一块。
 *
 * 上一版是六个 `scene.add.text(x, y, …)` 直接压在地形上，加一条血条也是
 * `fillRect` + 0.5 的黑底。问题有三：
 *
 *   1. **没有面板**。浅灰字压在草地上、深色条压在砂地上，对比度全看玩家
 *      站在哪儿，整块读起来像调试输出。
 *   2. 血条和角色头上那条是**两套画法**。第 7 轮给角色的血条做了描边、
 *      三档渐变、掉血残影，而这一条还是「黑底 + 两档纯色」。同一个游戏里
 *      同一个信息用两种画法，玩家要学两次。
 *   3. 坐标各自写死，压不压在一起只有截图能看出来，而截图里底下是草地时
 *      本来就看不清。
 *
 * 现在：一块带描边的圆角面板 + 文字统一描边 + 血条直接复用 render/hpbar.ts +
 * 坐标收进 hudLayout.ts（可单测重叠）。
 */
const PANEL_FILL = 0x11141c
const PANEL_EDGE = 0x3a4150
const EXP_FILL = 0x4f9dff
const CAST_FILL = 0xffb03a

export class Hud {
  private readonly cls: ClassId
  private readonly nickname: string
  private readonly scene: Phaser.Scene

  /**
   * 安全区偏移。**画面里所有 HUD 元素整体平移这一段**——面板的几何是绝对
   * 坐标画进 Graphics 的，所以给 Graphics 设个位置就等于整体平移；
   * 文字则各自加上它。零偏移时与从前逐像素相同。
   */
  private off = { x: 0, y: 0 }
  /** 技能栏居中要按安全区算，所以要记住四条边 */
  private insets: Insets = NO_INSETS
  /** 触屏端桌面技能栏隐藏时为真。普攻那行改印「[攻]」而不是「[右键]」 */
  private touch = false
  /** 血数读数补间：数字从旧值滚到新值；血条本身仍走即时快照值 */
  private shownHp = 0
  private lastHpAt = 0

  private title: Phaser.GameObjects.Text
  private level: Phaser.GameObjects.Text
  /** 面板底衬 + 经验条 + 蓄气条。血条另有一块（hpbar 要自己的 data 存残影） */
  private panel: Phaser.GameObjects.Graphics
  private hpBar: Phaser.GameObjects.Graphics
  private hpText: Phaser.GameObjects.Text
  private expText: Phaser.GameObjects.Text
  private wuzhuText: Phaser.GameObjects.Text
  private attackKey: Phaser.GameObjects.Text
  /** 当前锁定目标。和等级同一列右对齐，占位固定，名字变了 panel 不跳 */
  private targetKey: Phaser.GameObjects.Text
  /** 蓄气条右侧那一招的名字。触屏端桌面技能栏隐藏，靠这行才知道在蓄什么 */
  private castKey: Phaser.GameObjects.Text
  /** 新手小贴士行。轮完一遍后收起（见 tipRotate.ts） */
  private tipKey: Phaser.GameObjects.Text
  /** 进场时刻，贴士按它计时。Scene 复用时由新建的 Hud 重新计 */
  private readonly tipStartAt: number
  /** 上一帧这一行是不是复活读数（用来只在切换时改颜色） */
  private tipDead = false
  private skillBar: SkillBarGfx

  constructor(scene: Phaser.Scene, cls: ClassId, nickname: string) {
    this.cls = cls
    this.nickname = nickname
    // **不能把宽高存下来。** 缩放模式是 RESIZE（见 client/main.ts），
    // 窗口一变屏幕尺寸就变；存下来的话技能栏会留在旧的居中位置上。
    this.scene = scene

    // HUD 的字**一律描边**。面板已经给了底，但飘字、技能名这些会移到面板外，
    // 而且面板本身是半透明的，描边是唯一能保证到处都读得清的手段
    const text = (
      x: number, y: number, size: string, color: string,
    ): Phaser.GameObjects.Text => scene.add
      .text(x, y, '', {
        fontSize: size, color, stroke: '#05070b', strokeThickness: 3,
      })
      .setScrollFactor(0)
      .setDepth(DEPTH_UI + 2)

    this.panel = scene.add.graphics().setScrollFactor(0).setDepth(DEPTH_UI)
    this.hpBar = scene.add.graphics().setScrollFactor(0).setDepth(DEPTH_UI + 1)
    this.hpBar.setData('w', HP.w)

    this.title = text(TITLE.x, TITLE.y, '14px', '#e6e6ea')
    this.level = text(LEVEL_RIGHT, TITLE.y, '14px', '#ffd479')
    this.level.setOrigin(1, 0)
    this.hpText = text(HP_TEXT.x, HP_TEXT.y, '11px', '#ffffff')
    this.hpText.setOrigin(0.5, 0.5)
    this.expText = text(EXP_TEXT.x, EXP_TEXT.y, '11px', '#9fc4ff')
    this.wuzhuText = text(WUZHU.x, WUZHU.y, '12px', '#e8c86a')
    this.attackKey = text(ATTACK.x, ATTACK.y, '12px', '#cfd4e0')
    // 目标名和等级同一列右对齐，空串时是看不见的空 Text，不占视觉位置
    this.targetKey = text(LEVEL_RIGHT, PANEL.y + PANEL.h - 12, '10px', '#ff9f8a')
    this.targetKey.setOrigin(1, 0)
    this.castKey = text(CAST.x + CAST.w + 8, CAST.y - 3, '11px', '#ffb03a')
    this.castKey.setVisible(false)
    this.tipKey = text(TIP_LINE.x, TIP_LINE.y, '11px', '#c9d3e6')
    this.tipStartAt = performance.now()
    // 技能栏的格子数由职业决定，一次建好；唤灵只有 3 格
    this.skillBar = makeSkillBar(scene, CLASSES[cls].moves.length)

    this.drawPanel()
  }

  /** 面板底衬只画一次：它不随状态变 */
  private drawPanel(): void {
    const g = this.panel
    g.fillStyle(PANEL_FILL, 0.72)
    g.fillRoundedRect(PANEL.x, PANEL.y, PANEL.w, PANEL.h, 8)
    g.lineStyle(1, PANEL_EDGE, 0.9)
    g.strokeRoundedRect(PANEL.x + 0.5, PANEL.y + 0.5, PANEL.w - 1, PANEL.h - 1, 8)
    // 顶沿一道高光：一块纯色的圆角矩形读作一个色块，有高光才读作一块面板
    g.fillStyle(mix(PANEL_EDGE, 0xffffff, 0.35), 0.25)
    g.fillRect(PANEL.x + 8, PANEL.y + 1, PANEL.w - 16, 1)
  }

  /**
   * 安全区变了就整体挪一次。横竖屏切换会换掉四条边的值，所以每次
   * RESIZE 都要重设。
   */
  layout(insets: Insets): void {
    this.insets = insets
    this.off = { x: insets.left, y: insets.top }
    this.panel.setPosition(this.off.x, this.off.y)
    this.hpBar.setPosition(this.off.x, this.off.y)
    for (const [t, base] of [
      [this.title, TITLE], [this.level, { x: LEVEL_RIGHT, y: TITLE.y }],
      [this.hpText, HP_TEXT], [this.expText, EXP_TEXT],
      [this.wuzhuText, WUZHU], [this.attackKey, ATTACK],
      [this.targetKey, { x: LEVEL_RIGHT, y: PANEL.y + PANEL.h - 12 }],
      [this.castKey, { x: CAST.x + CAST.w + 8, y: CAST.y - 3 }],
      [this.tipKey, TIP_LINE],
    ] as const) {
      t.setPosition(base.x + this.off.x, base.y + this.off.y)
    }
  }

  /**
   * 触屏端把桌面技能栏藏起来。两套技能格子都画在屏幕底部，叠在一起时
   * 按下去的是触屏那一套，而看到的是桌面那一套——冷却读数会对不上。
   */
  setSkillBarVisible(on: boolean): void {
    this.touch = !on
    this.skillBar.g.setVisible(on)
    for (const t of [...this.skillBar.labels, ...this.skillBar.keys, ...this.skillBar.cds]) {
      t.setVisible(on)
    }
  }

  update(v: HudView): void {
    const c = CLASSES[this.cls]
    const xp = levelProgress(v.level, v.exp)
    // 标题只截昵称、保留职业名，满配昵称不撞到右侧等级字（接线点：hudLabelFit）
    this.title.setText(hudTitleText(c.name, this.nickname))
    this.level.setText(`Lv.${v.level}`)

    // 血条走和角色头顶完全同一套画法（描边 / 三档渐变 / 掉血残影）
    drawHpBar(this.hpBar, HP.x + HP.w / 2, HP.y, v.hp / v.maxHp, 16)

    const g = this.panel
    // 面板底衬不重画，条与蓄气条另起一块指令：这里只能重画后者，
    // 所以把它们放进 hpBar 之外的第三块会更干净——但那样又多一个对象。
    // 折中：面板这一块每帧重画，底衬也一起（几条指令，可忽略）
    g.clear()
    this.drawPanel()

    // 经验条：描边 + 底 + 填充 + 顶部高光，和血条同一套结构，只是更细
    g.fillStyle(0x0a0d13, 0.85)
    g.fillRect(EXP.x - 1, EXP.y - 1, EXP.w + 2, EXP.h + 2)
    g.fillStyle(0x232936, 0.9)
    g.fillRect(EXP.x, EXP.y, EXP.w, EXP.h)
    const k = xp.ratio
    if (k > 0) {
      g.fillStyle(shade(EXP_FILL, 0.75), 1)
      g.fillRect(EXP.x, EXP.y, EXP.w * k, EXP.h)
      g.fillStyle(mix(EXP_FILL, 0xffffff, 0.4), 0.85)
      g.fillRect(EXP.x, EXP.y, EXP.w * k, 1)
    }

    // 蓄气条。**castTime 按当前蓄的那一槽现取**——第 2 轮之前只有狂炎涌会蓄气，
    // 构造时取一次就够；现在阴阳士七招全蓄气、仙术士寒冰刺也蓄，各自时长不同
    const castTime = castTimeOf(this.cls, v.castSlot)
    if (v.castRemain > 0 && castTime > 0) {
      const progress = Math.max(0, Math.min(1, 1 - v.castRemain / castTime))
      g.fillStyle(0x0a0d13, 0.85)
      g.fillRect(CAST.x - 1, CAST.y - 1, CAST.w + 2, CAST.h + 2)
      g.fillStyle(0x232936, 0.9)
      g.fillRect(CAST.x, CAST.y, CAST.w, CAST.h)
      g.fillStyle(shade(CAST_FILL, 0.78), 1)
      g.fillRect(CAST.x, CAST.y, CAST.w * progress, CAST.h)
      g.fillStyle(mix(CAST_FILL, 0xffffff, 0.45), 0.85)
      g.fillRect(CAST.x, CAST.y, CAST.w * progress, 1.5)
    }
    // 蓄气时把招式名摆在条右边。没在蓄气就藏起来，面板不跳
    const castName = v.castRemain > 0 && castTime > 0 ? castBarLabel(this.cls, v.castSlot) : ''
    const castRemain = castRemainText(v.castRemain)
    this.castKey.setText(castName ? `${castName}${castRemain ? `　${castRemain}` : ''}` : '')
    this.castKey.setVisible(castName !== '')

    // 血数读数做补间：掉血时数字快速滚过去，余光能读出掉了多少。
    // 血条本身仍按即时快照值画（上面 drawHpBar 用的是 v.hp），所以判定读数不变。
    const now = performance.now()
    const dt = this.lastHpAt === 0 ? 0 : now - this.lastHpAt
    this.lastHpAt = now
    // shownHp 保持浮点，只在写文字时取整：每帧取整会让小步进展被抹掉而卡住读数。
    this.shownHp = this.shownHp === 0 ? v.hp : hudReadout(this.shownHp, v.hp, dt)
    const pct = hpPercentText(v.hp, v.maxHp)
    // 血量居中压在血条上，条宽 200px 装得下千分位；经验那行在条右边只有约 70px，故不改
    this.hpText.setText(`${groupedPair(displayInt(this.shownHp), v.maxHp)}${pct ? `　${pct}` : ''}`)
    this.expText.setText(xp.text)
    this.wuzhuText.setText(`五铢 ${groupedCount(v.wuzhu)}`)

    this.attackKey.setText(attackKeyLabel(this.touch, c.attack.name, v.attackCd))
    this.attackKey.setColor(v.attackCd > 0 ? '#7b8095' : '#cfd4e0')

    // 这一行三选一，优先级：倒下（复活倒计时，红字）> 血量偏低（红字，指向下一步）> 新手小贴士。
    // 小贴士触屏不印（没有这些键），轮完一遍（-1）就收起。文字与颜色没变时不重设，省每帧的排版
    const deadText = respawnText(v.dead, v.respawn)
    const lowText = deadText === '' ? lowHpHint(v.hp, v.maxHp, v.medicine, this.touch) : ''
    // 没有金创药时「用金创药」那条不轮到（接线点：tipRelevance），下标对应过滤后的表
    const shownTips = relevantTips(TIPS, v.medicine)
    const tipIdx = this.touch ? -1 : tipIndexAt(shownTips, performance.now() - this.tipStartAt)
    const tipText = deadText !== '' ? deadText
      : lowText !== '' ? lowText
        : tipIdx < 0 ? '' : `提示 ${shownTips[tipIdx].text}`
    if (this.tipKey.text !== tipText) this.tipKey.setText(tipText)
    const alarm = deadText !== '' || lowText !== ''
    if (alarm !== this.tipDead) {
      this.tipDead = alarm
      this.tipKey.setColor(alarm ? '#ff9f8a' : '#c9d3e6')
    }

    // 锁定目标名。混战时不用抬头看世界里的血条也能知道在打谁
    // 名字先按显示宽度截断（接线点：hudLabelFit），长昵称不撑出右对齐的面板
    const targetName = v.targetName === null ? null : fitLabel(v.targetName, TARGET_NAME_UNITS)
    const target = targetReadout(targetName, v.targetHp, v.targetMaxHp)
    this.targetKey.setText(target)
    this.targetKey.setVisible(target !== '')

    // 技能栏是**按传进去的宽度居中**的。要让它在安全区里居中，喂一个
    // 「等效宽度」`2×left + safeW`：(等效宽度 − 总宽)/2 正好等于
    // left + (safeW − 总宽)/2。比给 drawSkillBar 加一个 x 参数省事，
    // 也不用动它内部每一处坐标
    const safeW = this.scene.scale.width - this.insets.left - this.insets.right
    drawSkillBar(
      this.skillBar,
      this.insets.left * 2 + safeW,
      this.scene.scale.height - this.insets.bottom - SKILL_BAR_BOTTOM - SLOT_H,
      skillBarSlots(this.cls, v.level, v.skillCds, v.castRemain, v.castSlot),
    )
  }
}
