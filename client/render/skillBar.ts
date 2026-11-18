import type Phaser from 'phaser'
import { CLASSES } from '../../shared/classes'
import type { ClassId } from '../../shared/types'
import { DEPTH_UI } from '../ui/hudLayout'

export interface SkillSlotView {
  /** 显示的键号，'1' 起 —— 数字键就是槽位 + 1 */
  key: string
  name: string
  /** CD 剩余比例，0 = 可用，1 = 刚放完 */
  ratio: number
  /**
   * CD 剩余秒数。**比 ratio 多这一个字段是必要的**：格子上要印秒数，
   * 而从 ratio 反推需要知道这一招的 cd，那是 CLASSES 里的数据，
   * 绘制层不该再去查一遍配置。
   */
  cdLeft: number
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
  // 快照里的职业可能比本地表新（滚动发布，旧客户端先上的那几个）。查不到就整栏
  // 不画，而不是在 `CLASSES[cls].moves` 上抛 TypeError 让整帧渲染跟着崩。
  const def = Object.prototype.hasOwnProperty.call(CLASSES, cls)
    ? CLASSES[cls]
    : undefined
  if (!def) return []
  // 非有限等级判不出锁没锁：NaN > 任何数都是 false，会变成整栏全解锁；
  // 负数则把 1 级招也锁死。两者都按 1 级处理 —— 新人进门第一条招本就该能放。
  const lv = Number.isFinite(level) ? Math.max(1, level) : 1
  const cds = Array.isArray(skillCds) ? skillCds : []
  return def.moves.map((m, i) => {
    // skillCds 可能比格子短（快照比本地配置晚一帧），?? 0 兜住；快照里的
    // NaN / Infinity 是坏读数，按 0 处理 —— 否则 ratio/cdLeft 会是 NaN/Infinity，
    // 格上印出 "Infinity"，或出现「无遮罩的假在 CD」。
    const raw = cds[i] ?? 0
    const cd = Number.isFinite(raw) ? Math.max(0, raw) : 0
    return {
      key: String(i + 1),
      name: m.name,
      ratio: m.cd > 0 ? Math.min(1, cd / m.cd) : 0,
      cdLeft: cd,
      locked: m.level > lv,
      unlockLevel: m.level,
      casting: castRemain > 0 && castSlot === i,
    }
  })
}

/**
 * 格子上那一行冷却读数。**纯函数**，所以「临界值该印什么」能直接单测。
 *
 * 小于 0.05 秒时 `toFixed(1)` 会印出 `0.0`，而那时 ratio 仍 > 0、遮罩还在——
 * 玩家读到 0 就等于被告知可以放，按下去却没反应。所以剩余时间只要还在走，
 * 显示就永远不小于 0.1。这是「读数与就绪状态一致」而不是纯粹的数学四舍五入。
 */
export function formatCooldown(cdLeft: number, ratio: number): string {
  if (!Number.isFinite(cdLeft) || !Number.isFinite(ratio) || ratio <= 0 || cdLeft <= 0) return ''
  const cd = Math.max(0, cdLeft)
  if (cd >= 10) return String(Math.ceil(cd))
  return Math.max(0.1, cd).toFixed(1)
}

// ---------- Phaser 绘制（不进单测） ----------

export const SLOT_W = 62
export const SLOT_H = 40
const GAP = 5
/** 键号角标的边长 */
const BADGE = 14

export interface SkillBarGfx {
  g: Phaser.GameObjects.Graphics
  /** 招式名 */
  labels: Phaser.GameObjects.Text[]
  /** 键号（角标里）与冷却秒数（格子中央）各一组，复用不新建 */
  keys: Phaser.GameObjects.Text[]
  cds: Phaser.GameObjects.Text[]
}

const SLOT_FILL = 0x161b25
const SLOT_EDGE_READY = 0x7b8598
const SLOT_EDGE_LOCK = 0x2e3341
const SLOT_EDGE_CAST = 0xffb03a
const BADGE_FILL = 0x2a3140

/** 建一排格子。数量按职业招式数一次建好，之后只重画不增删 */
export function makeSkillBar(scene: Phaser.Scene, count: number): SkillBarGfx {
  const g = scene.add.graphics().setScrollFactor(0).setDepth(DEPTH_UI)
  const mk = (size: string, ox: number, oy: number): Phaser.GameObjects.Text[] =>
    Array.from({ length: count }, () => scene.add.text(0, 0, '', {
      fontFamily: '"PingFang SC", "Microsoft YaHei", sans-serif',
      fontSize: size,
      align: 'center',
      // 技能栏压在场景之上，底板是半透明的：描边是让它在任何地形上都读得清的
      // 唯一手段，和 HUD 面板里的字同一套处理
      stroke: '#05070b',
      strokeThickness: 3,
    }).setScrollFactor(0).setDepth(DEPTH_UI + 1).setOrigin(ox, oy))
  return {
    g,
    labels: mk('11px', 0.5, 0),
    keys: mk('10px', 0.5, 0.5),
    cds: mk('15px', 0.5, 0.5),
  }
}

/**
 * 画在屏幕底部居中。y 是这一排的顶边。
 *
 * 上一版一个格子是「半透明黑方块 + 1px 边框 + 键号和招式名两行文字」。
 * 三处不足：
 *   1. **键号和招式名挤成两行文字**，都在格子上半部。键号是按哪个键、
 *      招式名是这招叫什么，两件事该分开摆——键号进左上角标。
 *   2. **冷却只有一块从下往上退的黑遮罩，没有数字**。还剩几秒是玩家最想
 *      知道的那个数，而遮罩只给个大概。
 *   3. 平的方块没有厚度。顶沿一道亮边、底沿一道暗边就够了。
 *
 * 底部居中原来是 #chat-input 的位置，但那是个 DOM 覆盖层、只在打字时出现、
 * 而且更靠下（bottom: 28px），不冲突。
 */
export function drawSkillBar(
  gfx: SkillBarGfx, screenW: number, y: number, slots: SkillSlotView[],
): void {
  const { g, labels, keys, cds } = gfx
  g.clear()
  const total = slots.length * SLOT_W + (slots.length - 1) * GAP
  const left = (screenW - total) / 2
  slots.forEach((s, i) => {
    const x = left + i * (SLOT_W + GAP)
    const ready = !s.locked && s.ratio <= 0

    // 底板：圆角 + 顶沿亮边 + 底沿暗边，读作一块有厚度的键
    g.fillStyle(SLOT_FILL, s.locked ? 0.82 : 0.72)
    g.fillRoundedRect(x, y, SLOT_W, SLOT_H, 5)
    g.fillStyle(0xffffff, s.locked ? 0.04 : 0.09)
    g.fillRect(x + 4, y + 1, SLOT_W - 8, 1)
    g.fillStyle(0x000000, 0.3)
    g.fillRect(x + 4, y + SLOT_H - 2, SLOT_W - 8, 1)

    // 边框。能放时亮，蓄气中是橙的（和 HUD 的蓄气条同色），锁着的最暗
    g.lineStyle(
      s.casting ? 2 : 1,
      s.casting ? SLOT_EDGE_CAST : s.locked ? SLOT_EDGE_LOCK : SLOT_EDGE_READY,
      s.casting ? 1 : ready ? 0.95 : 0.55,
    )
    g.strokeRoundedRect(x + 0.5, y + 0.5, SLOT_W - 1, SLOT_H - 1, 5)

    // CD 遮罩：从底部往上升，退到 0 就是能放了。**上沿加一道亮线**——
    // 纯遮罩的边界在暗底上几乎看不见，那道线才是「还剩这么多」的读数
    if (s.ratio > 0) {
      const top = y + SLOT_H * (1 - s.ratio)
      g.fillStyle(0x05070b, 0.62)
      g.fillRect(x + 1, top, SLOT_W - 2, y + SLOT_H - top - 1)
      g.fillStyle(0x9fb4d8, 0.75)
      g.fillRect(x + 1, top, SLOT_W - 2, 1.5)
    }

    // 键号角标：左上角一个小方块
    g.fillStyle(BADGE_FILL, s.locked ? 0.7 : 0.95)
    g.fillRoundedRect(x + 3, y + 3, BADGE, BADGE, 3)

    const t = labels[i]
    const kt = keys[i]
    const ct = cds[i]
    if (!t || !kt || !ct) return

    kt.setPosition(x + 3 + BADGE / 2, y + 3 + BADGE / 2)
    kt.setText(s.key)
    kt.setColor(s.locked ? '#5b6070' : '#dfe6f2')

    // 招式名摆在下半部，给上面的角标腾开。**锁着的格子也要显示名字**——
    // 玩家要知道接下来会学到什么，第一版只印 Lv.N 把名字丢了
    t.setPosition(x + SLOT_W / 2, y + SLOT_H - 17)
    t.setText(s.name)
    t.setColor(s.locked ? '#5b6070' : s.ratio > 0 ? '#8b93a8' : '#e6e6ea')

    // 格子中央这一处轮着用：锁着时印解锁等级，解锁后印冷却读数。
    // 两者互斥（锁着的招不可能在冷却），所以可以共用一个 Text
    ct.setPosition(x + SLOT_W / 2, y + SLOT_H / 2 - 3)
    if (s.locked) {
      ct.setText(`Lv.${s.unlockLevel}`)
      ct.setFontSize(12)
      ct.setColor('#6f7688')
    } else {
      // 小于 10 秒给一位小数，那一位小数才让读数是活的
      ct.setText(formatCooldown(s.cdLeft, s.ratio))
      ct.setFontSize(15)
      ct.setColor('#ffd479')
    }
  })
}

export function destroySkillBar(gfx: SkillBarGfx): void {
  gfx.g.destroy()
  for (const t of [...gfx.labels, ...gfx.keys, ...gfx.cds]) t.destroy()
}
