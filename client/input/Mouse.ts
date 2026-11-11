import type Phaser from 'phaser'
import { MAP_H, MAP_W } from '../../shared/constants'
import { worldYOf } from '../render/project'

export interface MousePress {
  button: 'left' | 'right'
  /** 世界坐标（已做反投影） */
  wx: number
  wy: number
}

/**
 * 落点钳进图内。
 *
 * 谷壁那一轮把摄像机边界放宽了 RIM_DEPTH，于是**图外第一次变得点得到**。
 * 不钳的话：落点标记画在崖上、瞄准圈有一半悬空，而 `pathTo` 在两端都会把
 * 落点钳回图内，角色只走到墙根 —— 看到的和走到的对不上。
 * 钳在输入层是因为这里是世界坐标唯一的产地，往下游每加一个消费方
 * （落点标记、瞄准圈、cast 命令）就要多钳一次。
 */
export function clampToMap(wx: number, wy: number): { x: number; y: number } {
  return {
    x: Math.max(0, Math.min(MAP_W, wx)),
    y: Math.max(0, Math.min(MAP_H, wy)),
  }
}

/**
 * 只把鼠标按下翻译成世界坐标队列，**不做任何语义判断**——
 * 「右键点到怪算攻击、点到地算移动」是 GameScene 的事。
 * 这个边界让拾取规则改起来不用碰输入层。
 */
export class Mouse {
  private presses: MousePress[] = []
  private scene: Phaser.Scene | null = null

  private onDown = (p: Phaser.Input.Pointer): void => {
    // 触点归 Touch.ts 管。两边都收的话，手指按在技能按钮上会同时产生一次
    // 「右键点地移动」——角色会往按钮那个方向跑
    if (p.wasTouch) return
    // 中键和侧键没有游戏绑定，不能当作左键确认技能落点。
    if (p.button !== 0 && p.button !== 2) return
    const rawWx = p.worldX
    const rawScreenY = p.worldY
    // 非有限坐标（NaN / ±Infinity）不入队：落点会变成真命令或真 cast，
    // 而下游的 finiteNum / sim 守门本来就会把它丢掉，这里直接跳过更干净。
    // 必须在 worldYOf 转换**之前**判有限性：worldYOf 会把 Infinity 钳成 0，
    // 钳成 0 之后反而成了合法落点。
    if (!Number.isFinite(rawWx) || !Number.isFinite(rawScreenY)) return
    const rawWy = worldYOf(rawScreenY)
    const w = clampToMap(rawWx, rawWy)
    this.presses.push({
      // button: 0 左键 / 2 右键
      button: p.button === 2 ? 'right' : 'left',
      wx: w.x,
      wy: w.y,
    })
  }

  attach(scene: Phaser.Scene): void {
    if (this.scene === scene) return
    if (this.scene) this.detach(this.scene)
    this.scene = scene
    // 不关掉的话右键会弹出浏览器菜单，整个操作方式就没法用
    scene.input.mouse?.disableContextMenu()
    scene.input.on('pointerdown', this.onDown)
  }

  detach(scene: Phaser.Scene): void {
    // 旧场景的延迟收尾不能卸掉当前场景或清空它的新输入。
    if (this.scene !== scene) return
    scene.input.off('pointerdown', this.onDown)
    this.scene = null
    this.presses = []
  }

  /** 取走本帧攒下的所有按下事件 */
  consume(): MousePress[] {
    const out = this.presses
    this.presses = []
    return out
  }
}
