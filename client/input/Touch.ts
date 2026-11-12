import type Phaser from 'phaser'
import {
  hitButton, stickVector, type TouchButtonId, type TouchLayout,
} from '../ui/touchLayout'
import { worldYOf } from '../render/project'
import { clampToMap } from './Mouse'

/**
 * 触屏输入。与 `Mouse.ts` / `Keys.ts` 平级，沿用同一条边界：
 * **只把触点翻译成意图，语义判断留给 GameScene。**
 *
 * 触点在**按下的那一刻**判定一次角色并锁定，中途不改判——不锁的话
 * 从摇杆拖到技能按钮上会中途变成按技能，而手指在摇杆上乱划是常态。
 *
 * 多指同时按住是允许的（左手推摇杆、右手按技能），所以按 pointerId 分别记账。
 * Phaser 默认只开一个触点，构造时要显式加。
 */

/** 摇杆按住时每隔多久补发一条移动命令。见 ui/touchLayout.ts 顶部关于 moveTo 的说明 */
export const STICK_CMD_MS = 130
/** 摇杆指向的落点有多远。太近会走走停停，太远则松手后还会滑出去一大截 */
export const STICK_REACH = 300

type Role =
  | { kind: 'stick' }
  | { kind: 'button'; id: TouchButtonId }
  | { kind: 'field' }

export interface FieldTap {
  wx: number
  wy: number
}

export class Touch {
  /** 有没有真的收到过触点。没收到就一个控件都不画 */
  private seen = false
  private layout: TouchLayout | null = null
  private roles = new Map<number, Role>()
  private stickId: number | null = null
  private origin = { x: 0, y: 0 }
  private at = { x: 0, y: 0 }
  private edges = new Set<TouchButtonId>()
  private taps: FieldTap[] = []
  private scene: Phaser.Scene | null = null

  /** 每帧把当前排版喂进来。命中判定要用它 */
  setLayout(l: TouchLayout): void {
    this.layout = l
  }

  get active(): boolean {
    return this.seen
  }

  /** 摇杆正指着哪儿。没按住是 null */
  get moveVec(): { ux: number; uy: number } | null {
    if (this.stickId === null) return null
    return stickVector(this.origin, this.at.x, this.at.y)
  }

  /** 摇杆的原点与当前触点，画控件用。没按住是 null */
  get stickPose(): { ox: number; oy: number; x: number; y: number } | null {
    if (this.stickId === null) return null
    return { ox: this.origin.x, oy: this.origin.y, x: this.at.x, y: this.at.y }
  }

  /** 取一次「本帧刚按下」的按钮边沿，取走即清除。与 Keys.consumePress 同一套 */
  consumePress(id: TouchButtonId): boolean {
    if (!this.edges.has(id)) return false
    this.edges.delete(id)
    return true
  }

  /** 取走本帧攒下的战场轻点（世界坐标，已钳进图内） */
  consumeTaps(): FieldTap[] {
    const out = this.taps
    this.taps = []
    return out
  }

  clearEdges(): void {
    this.edges.clear()
  }

  private roleOf(p: Phaser.Input.Pointer): Role {
    const btn = this.layout ? hitButton(this.layout, p.x, p.y) : null
    if (btn) return { kind: 'button', id: btn.id }
    // 左半屏是摇杆区。**整个左半屏**而不是摇杆那个圈：浮动式摇杆的意义就是
    // 手指落在哪儿哪儿就是原点，要求先对准一个圈等于没浮动
    const w = this.scene?.scale.width ?? 0
    if (p.x < w / 2) return { kind: 'stick' }
    return { kind: 'field' }
  }

  private onDown = (p: Phaser.Input.Pointer): void => {
    if (!p.wasTouch) return
    this.seen = true
    const role = this.roleOf(p)
    this.roles.set(p.id, role)
    if (role.kind === 'button') {
      this.edges.add(role.id)
      return
    }
    if (role.kind === 'stick') {
      // 摇杆归第一根按住的手指；额外左区触点不能重置原点或抢走控制权。
      if (this.stickId !== null) return
      this.stickId = p.id
      this.origin = { x: p.x, y: p.y }
      this.at = { x: p.x, y: p.y }
      return
    }
    // 非有限坐标不入队：与 Mouse.ts 同理，worldYOf 会把 Infinity 钳成 0，
    // 钳成 0 之后反而成了合法落点。必须在转换前判原始屏幕坐标。
    if (!Number.isFinite(p.worldX) || !Number.isFinite(p.worldY)) return
    const w = clampToMap(p.worldX, worldYOf(p.worldY))
    this.taps.push({ wx: w.x, wy: w.y })
  }

  private onMove = (p: Phaser.Input.Pointer): void => {
    if (!p.wasTouch) return
    if (this.stickId !== p.id) return
    this.at = { x: p.x, y: p.y }
  }

  private onUp = (p: Phaser.Input.Pointer): void => {
    if (!p.wasTouch) return
    this.roles.delete(p.id)
    if (this.stickId === p.id) this.stickId = null
  }

  attach(scene: Phaser.Scene): void {
    // 同场景重复绑定不叠监听与触点 —— 每绑一次多一层的话，
    // 同一下按会进两次队列（轻点数组直接翻倍）
    if (this.scene === scene) return
    // 切换场景先摘旧场景：否则旧场景的监听还活着，旧场景的触点仍会采样
    if (this.scene) this.detach(this.scene)
    this.scene = scene
    // 默认只有一个触点。摇杆 + 技能要两根手指，多开两个留余量
    scene.input.addPointer(2)
    scene.input.on('pointerdown', this.onDown)
    scene.input.on('pointermove', this.onMove)
    scene.input.on('pointerup', this.onUp)
    scene.input.on('pointerupoutside', this.onUp)
  }

  detach(scene: Phaser.Scene): void {
    // 旧场景的延迟收尾不能卸掉当前场景或清空它的新输入（与 Mouse 同一条）
    if (this.scene !== scene) return
    scene.input.off('pointerdown', this.onDown)
    scene.input.off('pointermove', this.onMove)
    scene.input.off('pointerup', this.onUp)
    scene.input.off('pointerupoutside', this.onUp)
    this.scene = null
    // 场景关闭时不会逐根派发抬起；重进后不能沿用旧摇杆或未消费的动作。
    this.roles.clear()
    this.stickId = null
    this.edges.clear()
    this.taps = []
    this.layout = null
  }
}
