import type Phaser from 'phaser'
import { quantizeDir } from '../../shared/sim'
import { buttonLayout, effectiveUiScale, type ButtonId, type ButtonRect } from '../ui/layout'

/** 与 Keys 里的键位一一对应的动作名。普攻不在里面，见下面 attackDown 的说明 */
export type ActionName = 'skill' | 'stop' | 'medicine' | 'pickup' | 'bag' | 'chat'
// 注：'bag' 只有键盘（F2）会产生，触屏走 DOM 任务栏，见 layout.ts 的 buttonLayout

/** 摇杆死区与满偏，单位 CSS px */
const DEAD_ZONE = 12
const FULL_THROW = 48
/** 瞄准时手指偏移映射满射程所需的距离 */
const AIM_FULL = 72
/** 技能按钮向上拖出这么远再松手 = 取消 */
const CANCEL_DRAG = 60

interface Stick {
  pointerId: number
  /** 按下点即摇杆原点（浮动式） */
  ox: number
  oy: number
  dir: number | null
}

interface Aim {
  pointerId: number
  ox: number
  oy: number
  dx: number
  dy: number
  cancelled: boolean
}

/**
 * 触点 → 意图。**只做翻译，不做语义判断**——沿用 Mouse.ts 那条边界：
 * 「点到怪算攻击、点到地算移动」是 GameScene 的事。
 *
 * 触点在**按下的那一刻**判定一次角色并锁定，中途不改判。
 * 不锁的话手指从摇杆区拖到按钮上会跨角色跳变，摇杆会突然松掉。
 *
 * 命中测试在这里、绘制在 TouchControls、位置在 layout.ts 的 buttonLayout。
 * 三者共读同一份布局。
 */
export class Touch {
  private buttons: ButtonRect[] = []
  private viewW = 0

  private stick: Stick | null = null
  private aim: Aim | null = null
  private pressed = new Set<ActionName>()
  /** 右半屏的空白轻点，翻译成「点怪切目标」，坐标是 CSS px */
  private taps: Array<{ x: number; y: number }> = []
  /**
   * 普攻**不走 pressed 集合**：它没有对应的键盘键（键鼠端普攻是右键点怪），
   * 所以不该混进 Actions 的键位合流里，单独一个标记。
   */
  private attackDown = false
  private aimReleased: { dx: number; dy: number } | null = null

  /** 由 GameScene 每帧写入：当前职业的技能是否需要瞄准 */
  needsAim = false
  /** 脚边有没有掉落。没有时拾取按钮不画、也不参与命中测试 */
  pickupAvailable = false

  private hit(x: number, y: number): ButtonRect | null {
    for (const b of this.buttons) {
      if (b.id === 'pickup' && !this.pickupAvailable) continue
      if (Math.hypot(x - b.cx, y - b.cy) <= b.r) return b
    }
    return null
  }

  private onDown = (p: Phaser.Input.Pointer): void => {
    const b = this.hit(p.x, p.y)
    if (b) {
      this.pressButton(b.id, p)
      return
    }
    // 左半屏空白 = 摇杆（按下即原点）；右半屏空白 = 战场轻点
    if (p.x < this.viewW / 2) {
      this.stick = { pointerId: p.id, ox: p.x, oy: p.y, dir: null }
    } else {
      this.taps.push({ x: p.x, y: p.y })
    }
  }

  private pressButton(id: ButtonId, p: Phaser.Input.Pointer): void {
    if (id === 'attack') {
      this.attackDown = true
      return
    }
    if (id === 'skill' && this.needsAim) {
      // 要瞄的技能：按住不放先进瞄准态，松手才释放
      this.aim = { pointerId: p.id, ox: p.x, oy: p.y, dx: 0, dy: 0, cancelled: false }
      return
    }
    this.pressed.add(id as ActionName)
  }

  private onMove = (p: Phaser.Input.Pointer): void => {
    if (this.stick && this.stick.pointerId === p.id) {
      const dx = p.x - this.stick.ox
      const dy = p.y - this.stick.oy
      // 死区内不产生方向，避免手指微抖就开始走
      this.stick.dir = Math.hypot(dx, dy) < DEAD_ZONE ? null : quantizeDir(dx, dy)
      return
    }
    if (this.aim && this.aim.pointerId === p.id) {
      this.aim.dx = p.x - this.aim.ox
      this.aim.dy = p.y - this.aim.oy
      // 向**上**拖出 CANCEL_DRAG 以上算取消（王者的取消手势）
      this.aim.cancelled = this.aim.dy < -CANCEL_DRAG
    }
  }

  private onUp = (p: Phaser.Input.Pointer): void => {
    if (this.stick && this.stick.pointerId === p.id) {
      this.stick = null
      return
    }
    if (this.aim && this.aim.pointerId === p.id) {
      if (!this.aim.cancelled) this.aimReleased = { dx: this.aim.dx, dy: this.aim.dy }
      this.aim = null
    }
  }

  attach(scene: Phaser.Scene): void {
    this.layout(scene)
    // 多指：摇杆 + 按钮要能同时按住。Phaser 默认只有 1 个 pointer
    scene.input.addPointer(3)
    scene.input.on('pointerdown', this.onDown)
    scene.input.on('pointermove', this.onMove)
    scene.input.on('pointerup', this.onUp)
    scene.input.on('pointerupoutside', this.onUp)
  }

  detach(scene: Phaser.Scene): void {
    scene.input.off('pointerdown', this.onDown)
    scene.input.off('pointermove', this.onMove)
    scene.input.off('pointerup', this.onUp)
    scene.input.off('pointerupoutside', this.onUp)
  }

  /** 视口变了要重算按钮位置。由 UiScene 的 resize 回调驱动 */
  layout(scene: Phaser.Scene): void {
    const v = { w: scene.scale.width, h: scene.scale.height }
    this.viewW = v.w
    this.buttons = buttonLayout(v, effectiveUiScale(v, true))
  }

  /** 供 TouchControls 画按钮，避免它自己再算一遍布局 */
  get rects(): ButtonRect[] {
    return this.buttons
  }

  get moveDir(): number | null {
    return this.stick?.dir ?? null
  }

  /** 摇杆底座与帽子的屏幕位置，给 TouchControls 画 */
  get stickView(): { ox: number; oy: number; dx: number; dy: number } | null {
    if (!this.stick) return null
    const { ox, oy, dir } = this.stick
    if (dir === null) return { ox, oy, dx: 0, dy: 0 }
    const a = (dir / 256) * Math.PI * 2
    return { ox, oy, dx: Math.cos(a) * FULL_THROW, dy: Math.sin(a) * FULL_THROW }
  }

  /**
   * 瞄准中的归一化偏移（模长 0..1）与取消标记。
   * GameScene 据此换算世界落点，并画指示圈。
   */
  get aimView(): { nx: number; ny: number; cancelled: boolean } | null {
    if (!this.aim) return null
    const d = Math.hypot(this.aim.dx, this.aim.dy)
    if (d < 1) return { nx: 0, ny: 0, cancelled: this.aim.cancelled }
    const k = Math.min(1, d / AIM_FULL) / d
    return { nx: this.aim.dx * k, ny: this.aim.dy * k, cancelled: this.aim.cancelled }
  }

  consumePress(a: ActionName): boolean {
    if (!this.pressed.has(a)) return false
    this.pressed.delete(a)
    return true
  }

  /** 普攻按钮：按住就持续为 true。锁定目标是持久的，重复发命令由调用方去重 */
  consumeAttack(): boolean {
    const v = this.attackDown
    this.attackDown = false
    return v
  }

  consumeAimRelease(): { dx: number; dy: number } | null {
    const v = this.aimReleased
    this.aimReleased = null
    return v
  }

  consumeTaps(): Array<{ x: number; y: number }> {
    const out = this.taps
    this.taps = []
    return out
  }
}
