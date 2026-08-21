import Phaser from 'phaser'
import type { ClassId, InventorySlot } from '../../shared/types'
import { Touch } from '../input/Touch'
import { Hud, type HudView } from '../ui/Hud'
import { InventoryPanel } from '../ui/Inventory'
import { isTouchDevice, type ButtonRect } from '../ui/layout'
import { TouchControls, type ControlsView } from '../ui/TouchControls'

export interface UiSceneData {
  cls: ClassId
  nickname: string
}

/** 系统提示：第一条的屏幕 y、行距、活多久、末尾淡出多久、最多同时几条 */
const NOTICE_Y = 90
const NOTICE_STEP = 26
const NOTICE_MS = 2600
const NOTICE_FADE_MS = 400
const NOTICE_MAX = 4

/** GameScene → UiScene 的事件名。两个 Scene 只通过这些通信，不互相持引用 */
export const UI_EVENT = {
  hud: 'ui-hud',
  bagData: 'ui-bag-data',
  bagToggle: 'ui-bag-toggle',
  notice: 'ui-notice',
  controls: 'ui-controls',
} as const

/**
 * 独立的 UI Scene。**存在的唯一理由是相机 zoom。**
 *
 * Phaser 的相机 zoom 会连 setScrollFactor(0) 的对象一起变换——scrollFactor
 * 只管滚动偏移，不管缩放。实测 `shot.mjs --zoom 0.6` 下 HUD 缩到 60% 且
 * 从左上角位移到了画面中间。触屏端主相机 zoom ≠ 1，HUD 与按钮就会跟着
 * 变形，而按钮变形是**功能问题**：命中框缩到 44px 以下就点不着了。
 *
 * 每个 Scene 有独立相机，在这里创建的对象只被这里的相机看见，
 * 所以**零 ignore() 记账**。
 *
 * 考虑过并否决的替代方案：给主 Scene 补一个 zoom 恒 1 的 UI 相机。
 * 正向的 mainCam.ignore(uiObjects) 好办（UI 对象可枚举，十几个），
 * 但反向的 uiCam.ignore(worldObjects) 做不到——世界对象由 6 个 render
 * 模块动态创建，没有统一登记处，UI 相机会把整个世界再画一遍。
 */
export class UiScene extends Phaser.Scene {
  private hud!: Hud
  private bag!: InventoryPanel
  private notices: Phaser.GameObjects.Text[] = []
  /** 触屏端才有。键鼠端这两个恒为 null，一个对象都不建 */
  private touch: Touch | null = null
  private controls: TouchControls | null = null

  constructor() {
    super({ key: 'ui' })
  }

  create(data: UiSceneData): void {
    // UI 永远按 1:1 画。主相机怎么缩放与这里无关。
    this.cameras.main.setZoom(1)
    // 不透明背景会把游戏画面整个盖住
    this.cameras.main.transparent = true

    this.hud = new Hud(this, data.cls, data.nickname)
    this.bag = new InventoryPanel(this)

    /**
     * 触屏输入挂在 **UiScene** 上而不是 GameScene：按钮是 UI Scene 的对象，
     * 命中测试用的是 UI 坐标系（zoom 恒 1）。挂在主 Scene 上就要把触点
     * 坐标反着除一遍相机缩放，白绕一圈还容易错。
     */
    if (isTouchDevice()) {
      this.touch = new Touch()
      this.touch.attach(this)
      this.controls = new TouchControls(this, this.touch)
    }

    const game = this.scene.get('game')
    game.events.on(UI_EVENT.controls, (v: ControlsView) => {
      if (!this.touch || !this.controls) return
      this.touch.pickupAvailable = v.pickupAvailable
      this.controls.update(v)
    })
    game.events.on(UI_EVENT.hud, (v: HudView) => this.hud.update(v))
    game.events.on(UI_EVENT.bagToggle, () => this.bag.toggle())
    game.events.on(
      UI_EVENT.bagData,
      (d: { slots: InventorySlot[]; wuzhu: number }) => this.bag.update(d.slots, d.wuzhu),
    )
    game.events.on(UI_EVENT.notice, (text: string) => this.notice(text))

    // 手机转屏、软键盘弹出都会触发 resize，四块 UI 都要重排。
    // Touch 先重排：TouchControls 的位置是从 Touch.rects 读的
    this.scale.on('resize', () => {
      this.touch?.layout(this)
      this.controls?.layout()
      this.hud.layout()
      this.bag.layout()
      this.layoutNotices()
    })

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.touch?.detach(this))
  }

  /** GameScene 通过它拿触屏输入源，喂给 Actions。键鼠端为 null */
  get touchInput(): Touch | null {
    return this.touch
  }

  /**
   * 按钮的屏幕坐标。**给 scripts/smoke-touch.mjs 用**——
   * 端到端脚本要往按钮上派真实触摸事件，不能在脚本里复刻一份布局算术
   * （复刻一份就一定会和 layout.ts 漂开）。
   */
  buttonRectsForTest(): ButtonRect[] {
    return this.touch?.rects ?? []
  }

  /**
   * 系统提示。原来每条都往固定的 (宽/2, 90) 加一个 Text 且**从不销毁**，
   * 于是「升级！」「习得招式：…」连着来的时候几行字重叠成一团，
   * 而且会永远留在屏幕上。现在是一个有寿命的竖排队列。
   */
  private notice(text: string): void {
    const t = this.add
      .text(this.scale.width / 2, NOTICE_Y, text, { fontSize: '18px', color: '#ffd479' })
      .setOrigin(0.5, 0.5)
      .setScrollFactor(0)
      .setDepth(1000000)
    this.notices.push(t)
    // 只留最近几条。再多就算排开也会顶到 HUD 上去
    while (this.notices.length > NOTICE_MAX) this.dropNotice(this.notices[0])
    this.layoutNotices()
    this.tweens.add({
      targets: t,
      alpha: 0,
      delay: NOTICE_MS - NOTICE_FADE_MS,
      duration: NOTICE_FADE_MS,
      onComplete: () => this.dropNotice(t),
    })
  }

  private dropNotice(t: Phaser.GameObjects.Text): void {
    const i = this.notices.indexOf(t)
    if (i < 0) return
    this.notices.splice(i, 1)
    this.tweens.killTweensOf(t)
    t.destroy()
    this.layoutNotices()
  }

  /** 最新一条排在最下面，读起来和聊天记录一个方向 */
  private layoutNotices(): void {
    this.notices.forEach((t, i) => {
      t.setX(this.scale.width / 2)
      t.setY(NOTICE_Y + i * NOTICE_STEP)
    })
  }
}
