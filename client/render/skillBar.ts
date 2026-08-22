import type Phaser from 'phaser'
import { CLASSES } from '../../shared/classes'
import type { ClassId } from '../../shared/types'

export interface SkillSlotView {
  /** 显示的键号，'1' 起 —— 数字键就是槽位 + 1 */
  key: string
  name: string
  /** CD 剩余比例，0 = 可用，1 = 刚放完 */
  ratio: number
  locked: boolean
  /** 解锁所需等级。locked 为 false 时也填着，菜单与提示都用得上 */
  unlockLevel: number
  casting: boolean
}

/**
 * 技能栏要画什么。**纯函数**，所以能在 node 环境单测 ——
 * 和 render/statusIcons.ts 的 iconRow、render/labels.ts 的 stackLabels
 * 同一个套路：「画什么」可测，「怎么画」交给 Phaser。
 *
 * **未解锁的格子也占位**：位置固定，玩家才能预期「5 级会在第 3 格」。
 * 这一点靠 moves 按 level 升序保证（见 shared/classes.ts 的 skillsOf）。
 */
export function skillBarSlots(
  cls: ClassId, level: number, skillCds: number[],
  castRemain: number, castSlot: number,
): SkillSlotView[] {
  return CLASSES[cls].moves.map((m, i) => ({
    key: String(i + 1),
    name: m.name,
    // skillCds 可能比格子短（快照比本地配置晚一帧），?? 0 兜住
    ratio: m.cd > 0 ? Math.max(0, Math.min(1, (skillCds[i] ?? 0) / m.cd)) : 0,
    locked: m.level > level,
    unlockLevel: m.level,
    casting: castRemain > 0 && castSlot === i,
  }))
}

// ---------- Phaser 绘制（不进单测） ----------

export const SLOT_W = 62
export const SLOT_H = 34
const GAP = 4

export interface SkillBarGfx {
  g: Phaser.GameObjects.Graphics
  labels: Phaser.GameObjects.Text[]
}

/** 建一排格子。数量按职业招式数一次建好，之后只重画不增删 */
export function makeSkillBar(scene: Phaser.Scene, count: number): SkillBarGfx {
  const g = scene.add.graphics().setScrollFactor(0).setDepth(100)
  const labels = Array.from({ length: count }, () => scene.add.text(0, 0, '', {
    fontFamily: '"PingFang SC", "Microsoft YaHei", sans-serif',
    fontSize: '11px',
    align: 'center',
  }).setScrollFactor(0).setDepth(101).setOrigin(0.5, 0))
  return { g, labels }
}

/**
 * 画在屏幕底部居中。y 是这一排的顶边。
 *
 * 底部居中原来是 #chat-input 的位置，但那是个 DOM 覆盖层、只在打字时出现、
 * 而且更靠下（bottom: 28px），不冲突。
 */
export function drawSkillBar(
  gfx: SkillBarGfx, screenW: number, y: number, slots: SkillSlotView[],
): void {
  const { g, labels } = gfx
  g.clear()
  const total = slots.length * SLOT_W + (slots.length - 1) * GAP
  const left = (screenW - total) / 2
  slots.forEach((s, i) => {
    const x = left + i * (SLOT_W + GAP)
    // 底板：锁着的更暗
    g.fillStyle(0x000000, s.locked ? 0.68 : 0.5)
    g.fillRect(x, y, SLOT_W, SLOT_H)
    // 边框：能放时亮，蓄气中是橙的（和 HUD 的蓄气条同色）
    g.lineStyle(1, s.casting ? 0xffb03a : s.locked ? 0x3a3f4b : 0x6b7080, 1)
    g.strokeRect(x, y, SLOT_W, SLOT_H)
    // CD 遮罩：从底部往上升，退到 0 就是能放了
    if (s.ratio > 0) {
      g.fillStyle(0x000000, 0.55)
      g.fillRect(x, y + SLOT_H * (1 - s.ratio), SLOT_W, SLOT_H * s.ratio)
    }
    const t = labels[i]
    if (!t) return
    t.setPosition(x + SLOT_W / 2, y + 3)
    t.setText(s.locked ? `${s.key}  Lv.${s.unlockLevel}\n${s.name}` : `${s.key}\n${s.name}`)
    t.setColor(s.locked ? '#5b6070' : s.ratio > 0 ? '#7b8095' : '#e6e6ea')
  })
}

export function destroySkillBar(gfx: SkillBarGfx): void {
  gfx.g.destroy()
  for (const t of gfx.labels) t.destroy()
}
