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
    width: VIEW_W,
    height: VIEW_H,
    backgroundColor: '#232838',
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
    scene: [],
  })
  game.scene.add('game', GameScene, true, { nickname, cls })
  // 诊断用把手，scripts/browser-check.mjs 会读它
  ;(window as unknown as { __game: Phaser.Game }).__game = game
}
