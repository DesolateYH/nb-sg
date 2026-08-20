import type Phaser from 'phaser'
import { worldYOf } from '../render/project'

export interface MousePress {
  button: 'left' | 'right'
  /** 世界坐标（已做反投影） */
  wx: number
  wy: number
}

/**
 * 只把鼠标按下翻译成世界坐标队列，**不做任何语义判断**——
 * 「右键点到怪算攻击、点到地算移动」是 GameScene 的事。
 * 这个边界让拾取规则改起来不用碰输入层。
 */
export class Mouse {
  private presses: MousePress[] = []

  private onDown = (p: Phaser.Input.Pointer): void => {
    this.presses.push({
      // button: 0 左键 / 2 右键
      button: p.button === 2 ? 'right' : 'left',
      wx: p.worldX,
      wy: worldYOf(p.worldY),
    })
  }

  attach(scene: Phaser.Scene): void {
    // 不关掉的话右键会弹出浏览器菜单，整个操作方式就没法用
    scene.input.mouse?.disableContextMenu()
    scene.input.on('pointerdown', this.onDown)
  }

  detach(scene: Phaser.Scene): void {
    scene.input.off('pointerdown', this.onDown)
  }

  /** 取走本帧攒下的所有按下事件 */
  consume(): MousePress[] {
    const out = this.presses
    this.presses = []
    return out
  }
}
