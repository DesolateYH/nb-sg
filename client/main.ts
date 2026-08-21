import Phaser from 'phaser'
import { VIEW_H, VIEW_W } from '../shared/constants'
import { validNickname } from '../shared/protocol'
import { isClassId } from '../shared/classes'
import type { ClassId } from '../shared/types'
import { GameScene } from './scenes/GameScene'
import { UiScene } from './scenes/UiScene'

const form = document.getElementById('join') as HTMLFormElement
const nickInput = document.getElementById('nickname') as HTMLInputElement
const errorEl = document.getElementById('join-error') as HTMLParagraphElement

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

function start(nickname: string, cls: ClassId): void {
  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game',
    /**
     * 画布尺寸 = CSS 视口尺寸，**全出血无黑边**。
     *
     * 原先是固定 VIEW_W×VIEW_H + Scale.FIT：竖屏手机上 1280×720 会被
     * 等比缩进 390 宽的视口里，变成中间一条 390×219 的窄带，上下全是黑的。
     * VIEW_W/VIEW_H 保留作没有 window 时的兜底（和 tests/constants.test.ts）。
     */
    width: window.innerWidth || VIEW_W,
    height: window.innerHeight || VIEW_H,
    backgroundColor: '#232838',
    // RESIZE 下 Phaser 自己跟着视口变，转屏与软键盘弹出都会触发 scale resize
    scale: { mode: Phaser.Scale.RESIZE, autoCenter: Phaser.Scale.NO_CENTER },
    /**
     * **这里没有 DPR 相关的配置，是查证之后的结论而不是漏了。**
     * phaser@3.90 的 GameConfig 没有 `resolution` 字段（3.x 中途移除了），
     * ScaleManager 也从不读 devicePixelRatio —— 画布后备缓冲恒等于 CSS
     * 像素尺寸。所以 DPR 3 的手机上本来就只渲染 390×844 而不是 1170×2532，
     * 没有「2.25 倍像素量」可封顶。代价是高 DPR 屏上画面偏软，
     * 而这套纯几何画法本来也没有像素级细节要保。
     */
    scene: [],
  })
  game.scene.add('game', GameScene, true, { nickname, cls })
  // UI 在 GameScene 之后注册，所以渲染在它上层。
  // 独立 Scene 的唯一理由是相机 zoom，见 UiScene 的类注释。
  game.scene.add('ui', UiScene, true, { nickname, cls })
  // 诊断用把手，scripts/browser-check.mjs 会读它
  ;(window as unknown as { __game: Phaser.Game }).__game = game
}
