import Phaser from 'phaser'
import { VIEW_H, VIEW_W } from '../shared/constants'
import { validNickname } from '../shared/protocol'
import { isClassId } from '../shared/classes'
import type { ClassId } from '../shared/types'
import { GameScene } from './scenes/GameScene'
import { installInputGuard } from './input/guard'

// 模块顶层就装，这是页面自己的脚本能跑的最早时机。
// 放在 GameScene 里就晚了：那要等提交入场表单，入场页整段是不设防的。
installInputGuard(window)

const form = document.getElementById('join') as HTMLFormElement
const nickInput = document.getElementById('nickname') as HTMLInputElement
const errorEl = document.getElementById('join-error') as HTMLParagraphElement
const submitBtn = document.getElementById('join-submit') as HTMLButtonElement

form.addEventListener('submit', (e) => {
  e.preventDefault()
  const nickname = nickInput.value.trim()
  if (!validNickname(nickname)) {
    errorEl.textContent = '昵称须为 1~12 位中文、字母、数字或下划线'
    return
  }
  const cls = String(new FormData(form).get('cls') ?? '')
  if (!isClassId(cls)) {
    errorEl.textContent = '请选择职业'
    return
  }
  form.hidden = true
  start(nickname, cls)
})

// 监听装好了，现在才允许点。在这之前按钮是 disabled 的 ——
// 见 index.html 里 <form> 上方的注释：不然冷缓存下有 9 秒窗口，
// 点了会走浏览器原生提交、把页面刷掉。
submitBtn.disabled = false
submitBtn.textContent = '进入游戏'

function start(nickname: string, cls: ClassId): void {
  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game',
    // VIEW_W / VIEW_H 只是**初始**尺寸与设计基准（HUD 的排版按它对齐，
    // 见 client/ui/hudLayout.ts）。RESIZE 模式下画布跟着 #game 的实际大小走。
    width: VIEW_W,
    height: VIEW_H,
    backgroundColor: '#232838',
    /**
     * **RESIZE 而不是 FIT。**
     *
     * FIT 把 1280×720 等比缩放塞进窗口，于是任何非 16:9 的窗口都会留黑边——
     * 无头截图（1280×633）里那两条黑边就是它，占了画面宽度的 12%。
     * 玩家的窗口极少正好是 16:9。
     *
     * RESIZE 让画布等于窗口尺寸、摄像机视野跟着变大变小，一个像素都不浪费。
     * 代价是所有屏幕空间的 UI 都不能把宽高存下来用——见 Hud 里那两个 getter。
     */
    scale: { mode: Phaser.Scale.RESIZE, autoCenter: Phaser.Scale.NO_CENTER },
    scene: [],
  })
  game.scene.add('game', GameScene, true, { nickname, cls })
  // 诊断用把手，scripts/browser-check.mjs 会读它
  ;(window as unknown as { __game: Phaser.Game }).__game = game
}
