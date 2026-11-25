import { minimapRect } from './hudLayout'
import {
  NO_INSETS, insetRect, clampInsets, parseInsetsParam, type Insets,
} from './safeArea'

/**
 * 触屏控件的排版。**纯数据，不碰 Phaser**，所以「有没有两颗按钮叠在一起」
 * 「命中框够不够大」这类问题能直接单测——它们在真机上要用手指试出来，
 * 在截图里看不出来。
 *
 * 设计文档：`docs/superpowers/specs/2026-08-21-mobile-touch-support-design.md`。
 * 那份文档比这一轮做的多：**摇杆没有走文档 §3 的 `moveDir` 新命令**，
 * 而是复用已有的 `moveTo` —— 每隔一小段时间朝手指指的方向发一条落点在
 * 前方 300px 的移动命令。理由：`moveDir` 要动模拟层（分轴滑墙）、协议层
 * （SelfNet 加字段）与和解基准，文档 §3.4 自己也标了「本次改动里最容易漏的
 * 一条」；而复用 moveTo 一行模拟代码都不用改，也就不可能把两端跑散。
 * 代价是撞墙时角色会绕路而不是贴着墙滑——在这个地图上反而更省事。
 */

/**
 * 要不要一开始就摆出触屏那一套 UI。
 *
 * **不能只靠「收到过触点」来判。** 触屏 UI 一开就要把 DOM 任务栏从右下角
 * 挪到左上（右下整块让给摇杆与技能按钮），而任务栏是覆盖在 canvas 上的 DOM：
 * 不提前挪的话，玩家在手机上的**第一下**必然点在任务栏上——那一下被 DOM
 * 吃掉，Phaser 收不到，于是永远切不进触屏模式。实测踩过：横屏下点技能按钮
 * 的位置，打开的是「商店」菜单。
 *
 * 判据用「粗指针」而不是屏幕宽度：横屏手机可能比任何合理阈值都宽，
 * 而桌面浏览器缩小窗口不该切成触屏模式。`?touch=1` 留给截图脚本与调试。
 */
export function wantsTouchUi(o: {
  coarse: boolean; maxTouchPoints: number; search: string
}): boolean {
  if (/[?&]touch=1\b/.test(o.search)) return true
  return o.coarse || o.maxTouchPoints > 0
}

/** 命中框最小边长。Apple HIG 的最小可点尺寸，小于它在手机上按不准 */
export const MIN_HIT = 44

/** 命中框比画出来的圆宽出去多少。手指按下的点和看到的位置总有偏差 */
const HIT_PAD = 8

/** 摇杆死区与满偏（屏幕像素，已含 uiScale） */
const STICK_DEAD = 10
const STICK_FULL = 46

export type TouchButtonId = 'atk' | 'med' | 'pick' | `slot${number}`

export interface TouchButton {
  id: TouchButtonId
  /** 技能槽位；不是技能按钮时是 -1 */
  slot: number
  label: string
  x: number
  y: number
  r: number
}

export const MAX_TOUCH_SLOTS = 16

export interface TouchLayout {
  stick: { x: number; y: number; r: number }
  buttons: TouchButton[]
}

/**
 * 控件尺寸的基准比例。**按短边算**，理由是按钮该按拇指定大小：
 * 横竖屏切换时按钮不该突然变大变小。和相机没有关系——这是独立于世界比例的
 * 第二个尺度。
 */
export function uiScaleOf(w: number, h: number): number {
  // NaN 短边（坏视口）走下界：min(w,h)/420 为 NaN 时整个 min/max 链全是 NaN，
  // 全部按钮半径随之 NaN。Infinity 不走这里—— min 一取就是有限短边、已是既有行为。
  if (Number.isNaN(w) || Number.isNaN(h)) return 0.85
  return Math.max(0.85, Math.min(1.4, Math.min(w, h) / 420))
}

/**
 * 排一套触屏控件。
 *
 * 布局的骨架是「右下角一簇拇指区 + 左下角摇杆」：
 *   - 普攻最大、最靠角，因为它按得最频繁
 *   - 金创药与拾取叠在普攻正上方，两颗都是「偶尔按一下」
 *   - 技能沿底边**从右往左**排，放不下就往上换一行
 *
 * 换行的阈值把摇杆区与药/拾取那一列都刨掉了：七颗排一行在 390 宽的竖屏上
 * 会顶到摇杆，而推摇杆时误触技能是手机上最常见的一种手滑。
 */
/**
 * 排一套触屏控件。
 *
 * **全部坐标都在安全区矩形里算**，不是在整块屏幕里算。`viewport-fit=cover`
 * 让画布铺到刘海与 home 条底下，不退让的话「攻」按钮会压在 home 条上——
 * 那一片按下去是系统手势，不是普攻。零安全区时算出来与从前逐像素相同。
 */
export function touchLayout(
  w: number, h: number, slotCount: number, insets: Insets = NO_INSETS,
): TouchLayout {
  const safe = insetRect(w, h, insets)
  // 安全区面积归零（窗口被拖成一条线、安全区吃满视口、坏视口）时，任何
  // 按钮都落不到可点区域：半径会被夹到 0，几颗中心挤在一起，hitButton
  // 只能命中其中一颗。不如干脆不摆 —— 空布局安全、确定，也不会误导玩家。
  if (safe.w <= 0 || safe.h <= 0) {
    return { stick: { x: safe.x, y: safe.y, r: 0 }, buttons: [] }
  }
  // 比例按**安全区的短边**算：刘海吃掉一截之后，按钮该跟着可用区变小
  const s = uiScaleOf(safe.w, safe.h)
  // 槽位数夹成合法整数：非整数向下取整，负数/非有限退化成 0，天文数字封顶
  const slots = Number.isFinite(slotCount)
    ? Math.max(0, Math.min(MAX_TOUCH_SLOTS, Math.floor(slotCount)))
    : 0
  const buttons: TouchButton[] = []

  const right = safe.x + safe.w
  const bottom = safe.y + safe.h
  // 安全区比控件直径还窄时，先把半径让到 safe.w/2。只夹中心没用：
  // `safe.x + r > right - r` 时夹取区间是空的，按钮会被推到一侧、仍然压进刘海。
  // 正常屏上 safe.w/2 远大于这些半径，min 全是恒等变换
  const halfW = safe.w / 2
  const atkR = Math.min(37 * s, halfW)
  const smallR = Math.min(25 * s, halfW)
  const skillR = Math.min(24 * s, halfW)
  // 软键盘或分屏把有效高度压窄时，静止摇杆也要先缩到安全区放得下。
  const stickR = Math.min(56 * s, halfW, safe.h / 2)
  // 底部一簇（攻/药/拾）竖着叠两层需要 2*(atkR+smallR) 的高度。更矮的
  // 视口里它们必然越界或互相压住，按出去谁响都不确定 —— 不如不摆，
  // 只留自适应收窄的技能与摇杆。正常屏这个条件恒真，排版逐像素不变。
  const clusterFits = safe.h >= 2 * (atkR + smallR)
  // 按钮列与摇杆都夹回安全区。正常安全区下这几个 min/max 全是恒等变换，
  // 只有可用区退化时才会真的挪动
  const colX = Math.min(right - atkR, Math.max(safe.x + atkR, right - 66 * s))
  if (clusterFits) {

  buttons.push({ id: 'atk', slot: -1, label: '攻', x: colX, y: bottom - 66 * s, r: atkR })

  // 药 / 拾 / 交互 / 地图四颗小按钮。默认在普攻上方竖着叠两层、每层两颗。
  //
  // **交互（E）与地图（M）是后加的，而它们在手机上不是「可选」的**：
  // 采集、打造、发车、接悬赏、买卖全都走那一个键，没有它手机端等于
  // 这几套玩法都不存在；地图则是四千八的世界里唯一能读出「驿站在哪」的地方。
  //
  // **矮屏上这一列会顶到右上角的小地图** —— 横屏手机（844×390）实测
  // 「拾」正好压掉小地图的下沿。顶得到就把两层都压低一档、横着排，
  // 谁都不往上长。
  const mm = minimapRect(w, insets, h)
  // 两行先夹回安全区：矮窗口里 `bottom - 218s` 会把「拾」推到屏幕外
  // （1280×150 时 y=-35.3），那颗按钮就永远按不到了 —— 而它在手机上
  // 是采集、打造、发车、接悬赏的唯一入口。夹到上缘之后至少还看得见。
  const rowA = Math.max(safe.y + smallR, bottom - 152 * s)
  const rowB = Math.max(safe.y + smallR, bottom - 218 * s)
  const hitsMinimap = mm !== null
    && rowB - smallR < mm.y + mm.h && colX + smallR > mm.x
  // 两行挨得比两个直径还近才真的排不下，竖排会互相压住。
  // 只按「窗口矮」判的话，390×220 这种明明排得下的高度也会被硬挤成一排 ——
  // 「药」随即压到右上角的技能格上。判据只看两行的实际间距。
  const packed = rowA - rowB < smallR * 2
  const small = (id: TouchButtonId, label: string, cx: number, cy: number): void => {
    buttons.push({ id, slot: -1, label, x: cx, y: cy, r: smallR })
  }
  if (hitsMinimap || packed) {
    // 并排时「药」往左让开「拾」，但不能让出安全区：左右刘海很宽时
    // `colX - 62s` 会整颗落到左缘外，那一片按下去不是游戏。
    const medX = Math.min(right - smallR, Math.max(safe.x + smallR, colX - 62 * s))
    small('med', '药', medX, rowA)
    small('pick', '拾', colX, rowA)
  } else {
    small('med', '药', colX, rowA)
    small('pick', '拾', colX, rowB)
  }
  }

  const stickX = Math.min(
    safe.x + safe.w - stickR,
    Math.max(safe.x + stickR, safe.x + safe.w * 0.18),
  )
  const stickY = Math.min(
    bottom - stickR,
    Math.max(safe.y + stickR, bottom - 130 * s),
  )

  /**
   * 交互（E）与全屏地图（M）**不做成 canvas 按钮**，而是加进右下角那排
   * DOM 任务栏（见 client/index.html 与 client/ui/Menu.ts）。
   *
   * 试过三个 canvas 位置，每一个都撞上别的东西：
   *   - 右下那一簇：技能沿底边从右往左排，右列唯一还空着的 x 是普攻那一列，
   *     再往左一格就压到技能格上；而普攻那一列往上叠到第三层就顶到小地图
   *   - 摇杆正上方：横屏手机（844×390）上第二颗压到左上角的 HUD 面板
   *   - 屏幕左缘、面板下方那一竖条：那一带正好是触屏端 DOM 任务栏所在
   *     （`body.touch #taskbar` 挪到了 top: 100px），按钮被任务栏盖住
   *
   * 而任务栏是 DOM，排版由浏览器算 —— 加两颗不用管几何。它本来就是
   * 触屏端的主要入口（九页菜单全靠它），多两颗是同一套交互。
   */

  const pitch = 62 * s
  const firstX = Math.min(
    right - skillR,
    Math.max(safe.x + skillR, right - 140 * s),
  )
  // 左边界要给摇杆让开：摇杆中心在安全区的 18% 处，半径 56s，再留一指的余量
  const leftLimit = stickX + 56 * s + 22 * s
  const perRow = Math.max(1, Math.floor((firstX - leftLimit) / pitch) + 1)
  // 横向间距不动；纵向行距要按能放下的高度自适应。窄矮屏上技能被挤成单列/两列，
  // 行数变多，固定退 62s 会把上面几行顶出屏幕（320×180 的 slot6 y=-17.2、
  // 200×150 的 slot2 y=5.5），整颗按钮点不到。放不下就压缩行距，让最上一行的
  // 中心仍留在安全区上缘以内。正常屏 room 远大于所需高度，min 取恒等值，排版不变。
  const rows = Math.ceil(slots / perRow)
  let skillRadius = skillR
  let minY = safe.y + skillRadius           // 中心能到的最上位置
  let maxY = bottom - skillRadius           // 中心能到的最下位置
  let wantY = bottom - 46 * s               // 原本第 0 行的中心
  let room = wantY - minY
  // room<=0 未必只是「首行略过上缘」：390×40 这类视口的高度连一颗技能直径都
  // 不够，[minY,maxY] 的带宽为负，整叠会被推到上缘之外并叠成一点。按行数把
  // 半径一起缩到带宽内（每行留一档余量），中心才能逐颗 distinct、可点。
  // 正常屏 room>0，这段完全不触发，逐像素保持原样。
  if (room <= 0 && safe.h > 0) {
    const fit = safe.h / (2 * (rows + 1))
    if (fit > 0 && fit < skillRadius) {
      skillRadius = fit
      minY = safe.y + skillRadius
      maxY = bottom - skillRadius
      wantY = bottom - 46 * s
      room = wantY - minY
    }
  }
  // 带宽为正但只够把行距压到两颗直径以下时，圆会互相压住。半径再让一步，
  // 让行距至少有两个半径；正常屏 room 远大于所需高度，这里完全不触发。
  if (rows > 1 && room > 0) {
    const maxPitch = Math.min(pitch, room / (rows - 1))
    if (maxPitch < 2 * skillRadius) {
      skillRadius = maxPitch / 2
      minY = safe.y + skillRadius
      maxY = bottom - skillRadius
      wantY = bottom - 46 * s
      room = wantY - minY
    }
  }
  // room>0：首行本就在带内，只压缩行距把整叠塞进去（正常屏/320×180/200×150 走这条，
  // 逐像素不变）。room<=0：首行已越过上缘（如 200×59 的 wantY=19.9 < r=20.4），
  // 把行距 clamp 到 0 会让 7 颗叠成一点、只有 slot0 按得到；这时把整叠压进
  // [minY,maxY] 的带宽：最底行贴 maxY，逐行等比退到 minY，间距取带宽的 (rows-1)
  // 等分 —— 带宽为正时严格为正、有限，于是每颗中心 distinct 且都落得到、按得到。
  let rowPitch: number
  let firstY: number
  if (rows <= 1) {
    rowPitch = pitch
    firstY = Math.min(maxY, Math.max(minY, wantY))
  } else if (room > 0) {
    rowPitch = Math.min(pitch, room / (rows - 1))
    firstY = wantY
  } else {
    rowPitch = (maxY - minY) / (rows - 1)
    firstY = maxY
  }
  for (let i = 0; i < slots; i++) {
    const col = i % perRow
    const row = Math.floor(i / perRow)
    buttons.push({
      id: `slot${i}`,
      slot: i,
      label: String(i + 1),
      x: firstX - col * pitch,
      // 浮点累积可能让最上一行比 minY 小几个 ULP；夹回带宽，避免
      // 「中心越过上缘」这种差 2e-15 的假越界。正常屏全是恒等变换。
      y: Math.min(maxY, Math.max(minY, firstY - row * rowPitch)),
      r: skillRadius,
    })
  }

  return {
    stick: { x: stickX, y: stickY, r: stickR },
    buttons,
  }
}

/** 触点落在哪颗按钮上。落在空处返回 null —— 那一下要漏给战场 */
export function hitButton(l: TouchLayout, x: number, y: number): TouchButton | null {
  // 非有限值下每个距离比较都是 false，会让 best 停在最后一颗按钮上
  if (!Number.isFinite(x) || !Number.isFinite(y)) return null
  let best: TouchButton | null = null
  let bestD = Infinity
  for (const b of l.buttons) {
    const d = Math.hypot(x - b.x, y - b.y)
    if (d > b.r + HIT_PAD || d >= bestD) continue
    bestD = d
    best = b
  }
  return best
}

/**
 * 摇杆当前指向哪儿。返回单位向量，死区内返回 null。
 *
 * 死区是必须的：手指按住不动时会有几像素的抖，不设死区角色会自己原地转圈。
 * 推过满偏之后只给单位向量——这个 demo 没有「走多快」这一维，
 * 推得更远没有额外意义。
 */
export function stickVector(
  origin: { x: number; y: number }, x: number, y: number,
): { ux: number; uy: number } | null {
  // NaN 会穿过死区判断并算出 NaN 的方向，最后变成一条 NaN 的移动命令
  if (!Number.isFinite(x) || !Number.isFinite(y)) return null
  // 原点同理：只查 x/y 的话 NaN 原点会算出 NaN 的单位向量
  if (!Number.isFinite(origin.x) || !Number.isFinite(origin.y)) return null
  const dx = x - origin.x
  const dy = y - origin.y
  const d = Math.hypot(dx, dy)
  if (d < STICK_DEAD) return null
  return { ux: dx / d, uy: dy / d }
}

/** 摇杆帽画在哪儿（相对原点的偏移）。满偏之后就停在圈上 */
export function stickKnob(
  origin: { x: number; y: number }, x: number, y: number,
): { dx: number; dy: number } {
  // 非有限触点没有可画的位置，摇杆帽就留在原点
  if (!Number.isFinite(x) || !Number.isFinite(y)) return { dx: 0, dy: 0 }
  // 非有限原点同理：留在原点，比画 NaN 的偏移更安全
  if (!Number.isFinite(origin.x) || !Number.isFinite(origin.y)) return { dx: 0, dy: 0 }
  const dx = x - origin.x
  const dy = y - origin.y
  const d = Math.hypot(dx, dy)
  if (d <= STICK_FULL) return { dx, dy }
  return { dx: (dx / d) * STICK_FULL, dy: (dy / d) * STICK_FULL }
}

/**
 * 带调试覆盖的完整排版入口：?insets= 先经安全区模块夹到视口的 40%，
 * 再交给 touchLayout。把「读参数 → 夹取 → 排版」三步收在一处，
 * 调用方不必自己记着先 clamp（漏了 clamp 就会让安全区吃满视口）。
 * 纯函数，返回实际采用的 insets 供 DOM 覆盖层同口径避让。
 */
export function touchLayoutSafe(
  w: number, h: number, slotCount: number,
  insets: Insets = NO_INSETS, search = '',
): { layout: TouchLayout; insets: Insets } {
  const forced = parseInsetsParam(search)
  const used = clampInsets(forced ?? insets, w, h)
  return { layout: touchLayout(w, h, slotCount, used), insets: used }
}

/**
 * 调试叠层的纯数据行：摇杆 + 每颗按钮，命中圈比画出来的圆大一圈。
 * 画法（Graphics / DOM）只消费这些行；坏布局给空数组，不把 NaN 坐标交给绘制层。
 */
export interface TouchOverlayRow {
  id: string
  label: string
  x: number
  y: number
  r: number
  hitR: number
}

export function touchLayoutRows(l: TouchLayout | null | undefined): TouchOverlayRow[] {
  if (!l || typeof l !== 'object' || !Array.isArray(l.buttons)
    || !l.stick || !Number.isFinite(l.stick.x) || !Number.isFinite(l.stick.y)
    || !Number.isFinite(l.stick.r)) return []
  const rows: TouchOverlayRow[] = [{
    id: 'stick', label: '摇杆',
    x: l.stick.x, y: l.stick.y, r: l.stick.r, hitR: l.stick.r + HIT_PAD,
  }]
  for (const b of l.buttons) {
    if (!b || !Number.isFinite(b.x) || !Number.isFinite(b.y) || !Number.isFinite(b.r)) continue
    rows.push({ id: b.id, label: b.label, x: b.x, y: b.y, r: b.r, hitR: b.r + HIT_PAD })
  }
  return rows
}

/** 布局摘要文案：键数与摇杆位置，坏布局给空串。 */
export function touchOverlayText(l: TouchLayout | null | undefined): string {
  const rows = touchLayoutRows(l)
  if (rows.length === 0) return ''
  return `触屏布局：${rows.length - 1}键 · 摇杆(${Math.round(rows[0].x)},${Math.round(rows[0].y)})`
}

/**
 * R5 排版审计：检查每颗按钮与摇杆都在安全区内、按钮两两不重叠、
 * 叠层读数确定。可注入坏布局自证；纯读取，不写状态。
 */
export interface TouchAuditInput {
  w?: number
  h?: number
  insets?: Insets
}

export interface TouchAudit {
  ok: boolean
  problems: string[]
  buttons: number
  checked: number
  deterministic: boolean
}

export function auditTouchLayout(
  l: TouchLayout | null | undefined,
  input: TouchAuditInput = {},
): TouchAudit {
  if (!l || typeof l !== 'object' || !Array.isArray(l.buttons) || !l.stick
    || !Number.isFinite(l.stick.x) || !Number.isFinite(l.stick.y)
    || !Number.isFinite(l.stick.r)) {
    return { ok: false, problems: ['布局非法'], buttons: 0, checked: 0, deterministic: false }
  }
  const problems: string[] = []
  const safe = insetRect(input.w ?? 390, input.h ?? 844, input.insets ?? NO_INSETS)
  const eps = 1e-6
  const inside = (x: number, y: number, r: number): boolean => (
    x - r >= safe.x - eps && x + r <= safe.x + safe.w + eps
    && y - r >= safe.y - eps && y + r <= safe.y + safe.h + eps
  )
  if (!inside(l.stick.x, l.stick.y, l.stick.r)) problems.push('摇杆出界')
  let checked = 0
  for (const b of l.buttons) {
    if (!b || !Number.isFinite(b.x) || !Number.isFinite(b.y) || !Number.isFinite(b.r)) {
      problems.push('按钮非有限')
      continue
    }
    if (!inside(b.x, b.y, b.r)) problems.push(`按钮 ${b.id} 出界`)
    for (const other of l.buttons) {
      if (other === b || !other) continue
      if (Math.hypot(b.x - other.x, b.y - other.y) <= b.r + other.r) {
        problems.push(`按钮 ${b.id} 与 ${other.id} 重叠`)
      }
    }
    checked++
  }
  const deterministic = JSON.stringify(touchLayoutRows(l)) === JSON.stringify(touchLayoutRows(l))
  return {
    ok: problems.length === 0 && deterministic,
    problems,
    buttons: l.buttons.length,
    checked,
    deterministic,
  }
}
