/**
 * HUD 的排版。**纯数据，不碰 Phaser**，所以「有没有两块压在一起」「有没有
 * 跑出面板」这类问题能直接单测。
 *
 * 为什么值得单测：上一版的 HUD 是六个 `scene.add.text(x, y, …)` 各自写死坐标，
 * 加一行就得手算一遍，而压在一起这件事只有截图能发现——截图里又常常因为
 * 底下是草地而看不清。把坐标收成一张表之后，重叠是可断言的。
 */

import { moveOf } from '../../shared/classes'
import type { ClassId } from '../../shared/types'
import { NO_INSETS, type Insets } from './safeArea'
import { formatCooldown } from './hudCooldown'

export interface Rect {
  x: number
  y: number
  w: number
  h: number
}

/** 面板内缘留白 */
const PAD = 12

/**
 * 屏幕左上那一块。
 *
 * 上一版没有面板，文字和条直接压在地形上：草地上的浅灰字、砂地上的深色条，
 * 对比度全看玩家站在哪儿，整块读起来像调试输出。
 */
export const PANEL: Rect = { x: 10, y: 8, w: 292, h: 84 }

/** 职业 · 昵称。左对齐 */
export const TITLE = { x: PANEL.x + PAD, y: PANEL.y + 7 }
/** 等级。**右对齐**到面板右内缘，所以 x 是右边界 */
export const LEVEL_RIGHT = PANEL.x + PANEL.w - PAD

/** 血条。宽度留出右边一截给经验值文字 */
export const HP: Rect = { x: PANEL.x + PAD, y: PANEL.y + 28, w: 200, h: 12 }
/** 血量数字：**居中压在血条上**。放条右边要么挤到经验文字，要么撑宽整块面板 */
export const HP_TEXT = { x: HP.x + HP.w / 2, y: HP.y + HP.h / 2 }

/** 经验条。比血条细一半——它是次要信息 */
export const EXP: Rect = { x: PANEL.x + PAD, y: PANEL.y + 46, w: 200, h: 6 }
/** 经验数字放条的右边。条太细，压上去字会盖满整条 */
export const EXP_TEXT = { x: EXP.x + EXP.w + 8, y: EXP.y - 4 }

/** 五铢 */
export const WUZHU = { x: PANEL.x + PAD, y: PANEL.y + 58 }
/**
 * 普攻名与冷却。和五铢同一行，往右让开。
 * 五铢带千分位后最长 8 位数约 95px，原来的 86px 会压到普攻字上，所以右移到 100。
 */
export const ATTACK = { x: PANEL.x + PAD + 100, y: PANEL.y + 58 }

/**
 * 普攻那一行写什么。**纯函数**：触屏端没有右键，照写「[右键]」等于教一套
 * 按不出来的操作（和 keyHints 里触屏另写一份同一个理由）。冷却读数沿用
 * `toFixed(1)`，坏读数不印 NaN / Infinity。
 */
export function attackKeyLabel(touch: boolean, name: string, cd: number): string {
  const key = touch ? '[攻]' : '[右键]'
  // 读法与技能格、触屏「攻」一致（10 秒以上取整），同一屏不出现两种写法
  const read = formatCooldown(cd, 1)
  const tail = read === '' ? '' : `  ${read}s`
  return `${key} ${name}${tail}`
}

/**
 * 蓄气条。**在面板之外、下方**。
 *
 * 放面板里试过不行：蓄气是间歇出现的，占着面板里一块位置的话，不蓄气时
 * 那块是空的、面板显得缺一块；而面板高度跟着伸缩会让上面所有东西跳动。
 */
export const CAST: Rect = { x: PANEL.x + PAD, y: PANEL.y + PANEL.h + 6, w: 200, h: 8 }

/**
 * 新手小贴士那一行。摆在蓄气条下面一截：蓄气条只在蓄气时出现，
 * 贴士行与它错开一行高，蓄气时两者不叠字。
 */
export const TIP_LINE = { x: PANEL.x + PAD, y: PANEL.y + PANEL.h + 22 }
/** 贴士一行的高度：11px 字的行高再留一点余量。下面的追踪条要整块让在它之下 */
export const TIP_LINE_H = 16

/**
 * 蓄气条上的剩余秒数。**纯函数**：条只给进度，玩家不知道还要站多久 ——
 * 而被打断整条丢失时，这个数正是决定要不要躲的关键信息。
 */
export function castRemainText(remain: number): string {
  if (!Number.isFinite(remain) || remain <= 0) return ''
  return `${remain.toFixed(1)}s`
}

/**
 * 血条上那行百分比。**纯函数**：血条数字只有「45 / 90」时还得自己换算
 * 还剩几成，混战时一眼想知道的是「快没血了没有」。坏读数返回空串。
 */
export function hpPercentText(hp: number, maxHp: number): string {
  if (!Number.isFinite(hp) || !Number.isFinite(maxHp) || maxHp <= 0) return ''
  const ratio = Math.max(0, Math.min(1, hp / maxHp))
  return `${Math.round(ratio * 100)}%`
}

/**
 * 蓄气条旁边那行招式名。**纯函数**，从 moveOf 现算，和技能栏同一处出处
 * —— 不手写第二份招式名表。条本身只是橙色进度，不说是哪一招；桌面上
 * 技能栏那一格会高亮，可触屏端桌面技能栏是隐藏的，手机上蓄气时得靠这行
 * 才知道在蓄什么。没在蓄气 / 槽位坏 / 未知职业返回空串。
 */
export function castBarLabel(cls: ClassId, castSlot: number): string {
  const move = moveOf(cls, castSlot)
  return move === null ? '' : `${move.name} · 蓄气中`
}

/** 技能栏离屏幕底边多远 */
export const SKILL_BAR_BOTTOM = 64

/**
 * 小地图的边长。**固定值，不随窗口缩放**——边长跟着窗口变的话
 * 同一段距离在不同窗口下对应的小地图长度不一样，玩家没法靠它估距离。
 */
export const MINIMAP_SIZE = 168
export const MINIMAP_MARGIN = 10

/**
 * 小地图的位置：屏幕右上角。左上被 HUD 面板占了，右下是任务栏，
 * 底部中间是技能栏，剩下的只有这一个角。
 *
 * 窗口窄到放不下就返回 null 而不是硬塞——塞进去会压在血条上，
 * 而血条是比小地图重要得多的信息。手机横屏的窄边会走到这一条。
 *
 * **矮窗口同理**：高度只放得下 HUD 面板的横条里，168px 的方块会从
 * 屏幕下沿整块探出去，只剩一条边在画面里。调用方据此隐藏。
 */
export function minimapRect(
  viewW: number, insets: Insets = NO_INSETS, viewH = Infinity,
): Rect | null {
  // 非有限输入返回 null：NaN 参与的比较恒假会跳过两个「放不下」判断，
  // 最后返回 x/y 为 NaN/Infinity 的矩形。viewH=+Infinity 是默认值（高度不限），
  // 只有 NaN 是坏的；insets.bottom 本函数不读，不拦它。
  if (!Number.isFinite(viewW)
    || !Number.isFinite(insets.left)
    || !Number.isFinite(insets.right)
    || !Number.isFinite(insets.top)
    || Number.isNaN(viewH)) return null
  // 判「放不放得下」用的是**安全区宽度**：刘海吃掉一截之后可用的就那么多
  const safeW = viewW - insets.left - insets.right
  if (safeW < PANEL.x + PANEL.w + MINIMAP_SIZE + MINIMAP_MARGIN * 2) return null
  // 纵向也判：上边距 + 方块 + 下边距都得在视口里
  if (insets.top + MINIMAP_MARGIN + MINIMAP_SIZE + MINIMAP_MARGIN > viewH) return null
  return {
    x: viewW - insets.right - MINIMAP_MARGIN - MINIMAP_SIZE,
    y: insets.top + MINIMAP_MARGIN,
    w: MINIMAP_SIZE,
    h: MINIMAP_SIZE,
  }
}

/**
 * 屏幕空间 UI 的深度基准。
 *
 * **必须高于世界里任何东西。** 原来 HUD 是 99~101，那时全部静态场景都烤在
 * 一张 depth -100000 的贴图里，怎么都在 HUD 之下。第 21 轮把有体积的场景元素
 * 拆成按 `depthOf(地面线 y)` 排序之后，它们的深度最高到地图高度（MAP_H，
 * 现为 9600）——于是**竹子会画在 HUD 面板上、屋顶会盖住技能栏**。
 * 走到地图南边就能看见。
 *
 * 900000 的位置：高于世界（≤9600）、高于技能特效（100000）、
 * 高于飘尘（500000），低于飘字与系统提示（1000000+）。
 */
export const DEPTH_UI = 900000

/**
 * HUD 面板右下角那行「当前锁定目标」。**纯函数**，没有目标时返回空串，
 * 让调用方把 widget 藏起来 —— 混战时最想知道的是「我在打谁」，
 * 而目标血条画在它自己头顶，HUD 这行只需要名字。
 */
export function targetLabel(name: string | null): string {
  if (typeof name !== 'string') return ''
  // 昵称可以是纯空格（切磋对手那一路），照拼会显示一个光秃秃的箭头。
  // 顺手裁掉两侧空白，名字读起来也干净
  const trimmed = name.trim()
  if (trimmed.length === 0) return ''
  return `→ ${trimmed}`
}

/** 两个矩形有没有重叠 */
export function overlaps(a: Rect, b: Rect): boolean {
  return a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h
}

/** r 是否完整落在 outer 内 */
export function contains(outer: Rect, r: Rect): boolean {
  return r.x >= outer.x && r.y >= outer.y
    && r.x + r.w <= outer.x + outer.w
    && r.y + r.h <= outer.y + outer.h
}

/**
 * 面板里的那几块条。给单测遍历用——新加一块忘了登记，
 * 「两两不重叠」那条断言就管不到它了，所以这张表本身也要被断言覆盖完整。
 */
export const PANEL_BARS: Record<string, Rect> = { HP, EXP }
