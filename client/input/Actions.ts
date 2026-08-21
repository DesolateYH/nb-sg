import { KEY, type Keys } from './Keys'
import type { ActionName, Touch } from './Touch'

const KEY_OF: Record<ActionName, string> = {
  skill: KEY.skill,
  stop: KEY.stop,
  medicine: KEY.useMedicine,
  pickup: KEY.pickup,
  bag: KEY.bag,
  chat: KEY.chat,
}

/**
 * 把键盘边沿与触屏按钮边沿合流成**一个源**。
 *
 * 存在的理由：不合流的话 GameScene 里每个
 * `this.keys.consumePress(KEY.xxx)` 都要长出一个
 * `|| this.touch.consumePress('xxx')` 的分支，六处全要改，
 * 以后再加一个动作就是七处。
 *
 * 合流之后 GameScene 里**没有任何设备判断**——键鼠没接就是没有键盘边沿，
 * 触屏没接就是 touch 为 null、moveDir 恒为 null。
 */
export class Actions {
  /**
   * touch 传的是**取值函数**而不是实例：GameScene 的 create 比 UiScene 的
   * 先跑，构造这个对象时触屏源还不存在。
   */
  constructor(private keys: Keys, private touchOf: () => Touch | null) {}

  consume(a: ActionName): boolean {
    // 两边都要取，不能短路：同一帧键盘和按钮都按了，两个边沿都该被清掉，
    // 否则残留的那个会在下一帧莫名触发一次。
    const byKey = this.keys.consumePress(KEY_OF[a])
    const byTouch = this.touchOf()?.consumePress(a) ?? false
    return byKey || byTouch
  }

  get moveDir(): number | null {
    return this.touchOf()?.moveDir ?? null
  }
}
