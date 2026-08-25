import Phaser from 'phaser'
import { VIEW_H, VIEW_W } from '../shared/constants'
import { validNickname } from '../shared/protocol'
import { CLASSES, isClassId } from '../shared/classes'
import type { ClassId } from '../shared/types'
import { GameScene } from './scenes/GameScene'
import { installInputGuard } from './input/guard'
import { hintRows } from './ui/keyHints'
import { sfx } from './audio/sfx'
import { loadSettings } from './ui/settings'
import { wantsTouchUi } from './ui/touchLayout'

// 模块顶层就装，这是页面自己的脚本能跑的最早时机。
// 放在 GameScene 里就晚了：那要等提交入场表单，入场页整段是不设防的。
installInputGuard(window)

/**
 * 操作说明**在这里生成，不写在 index.html 里**。
 *
 * 写死在 HTML 里的那份已经错过两次（转俯视角少改四项、多招式之后仍写着
 * 「Q 技能」而 Q 早已废弃）。从 KEY 现算之后不可能再漂，配套单测见
 * tests/keyHints.test.ts。
 *
 * 用 DOM 节点拼而不是 innerHTML：这些文本全是常量，但入场页是唯一还有
 * 手写 HTML 的地方，保持「不往 innerHTML 里塞东西」这条规矩省心。
 */
function renderHints(): void {
  const box = document.getElementById('hint')
  if (!box) return
  // 手机上照搬键盘那份说明，等于每个手机玩家看到的第一屏都在教用不了的操作
  const touch = wantsTouchUi({
    coarse: window.matchMedia?.('(pointer: coarse)').matches ?? false,
    maxTouchPoints: navigator.maxTouchPoints ?? 0,
    search: window.location.search,
  })
  const rows = hintRows(touch)
  box.textContent = ''
  rows.forEach((row, i) => {
    const line = document.createElement('div')
    if (i === rows.length - 1) line.className = 'dim'
    for (const h of row) {
      const k = document.createElement('kbd')
      k.textContent = h.keys
      line.append(k)
      const t = document.createElement('span')
      t.textContent = h.label
      line.append(t)
    }
    box.append(line)
  })
}

/** 职业卡的强调色取各自的战袍色，和角色身上穿的是同一个色号 */
function tintClassCards(): void {
  for (const el of document.querySelectorAll<HTMLLabelElement>('#classes label')) {
    const input = el.querySelector<HTMLInputElement>('input')
    if (!input || !isClassId(input.value)) continue
    const hex = CLASSES[input.value].tint.toString(16).padStart(6, '0')
    el.style.setProperty('--tint', `#${hex}`)
  }
}

renderHints()
tintClassCards()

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
  // 浏览器不许在用户手势之前出声。整个流程里第一次点击就是这一下，
  // 错过它的话 AudioContext 会一直 suspended，游戏里一声不响
  sfx.setVolume(loadSettings().volume)
  sfx.resume()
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
  // 诊断用把手，scripts/browser-check.mjs 会读它们
  ;(window as unknown as { __game: Phaser.Game }).__game = game
  ;(window as unknown as { __sfx: typeof sfx }).__sfx = sfx
}
