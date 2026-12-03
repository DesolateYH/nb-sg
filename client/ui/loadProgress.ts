/**
 * 入场加载进度条的**纯数据状态机**。
 *
 * 点「进入游戏」之后、世界首帧出现之前，玩家原本只看到一块深色空画布
 * （入场表单当场被 hidden，黑屏因此而来）。这里把那段等待拆成几个**真实
 * 里程碑**，每个里程碑对应玩家能看到的一个阶段；DOM 遮罩读这里的输出决定
 * 百分比、文案与是否移除。纯函数、不碰 DOM、不碰 Phaser，node 下可单测。
 *
 * 里程碑百分比与文案均为 **demo 自创的加载体验参数**，官方数据里没有这些；
 * 它们只决定「这一刻玩家看到什么」，不进协议、不进存档、不改玩法数值。
 */

export type LoadStage =
  | 'idle'
  | 'submitting'
  | 'booting'
  | 'baking'
  | 'sceneReady'
  | 'connecting'
  | 'worldReady'

export interface LoadView {
  /** 0..100 的进度条百分比 */
  percent: number
  /** 玩家看到的阶段文案 */
  label: string
  /** 世界首帧已就绪，遮罩可以移除 */
  done: boolean
}

const STAGE_VIEW: Record<LoadStage, LoadView> = {
  idle: { percent: 0, label: '', done: false },
  submitting: { percent: 6, label: '正在唤醒客栈…', done: false },
  booting: { percent: 22, label: '正在铺开巴郡东郊…', done: false },
  baking: { percent: 55, label: '正在描绘山川屋舍…', done: false },
  sceneReady: { percent: 82, label: '正在点亮人物与灯火…', done: false },
  // 建连到首帧快照之间可能等好几秒（弱网 / 服务端慢）。这段如果继续显示
  // 「正在点亮人物与灯火」就是在骗人；给一个独立的里程碑说明真正在等什么。
  connecting: { percent: 88, label: '正在连入巴郡…', done: false },
  worldReady: { percent: 100, label: '一切就绪', done: true },
}

/**
 * 里程碑 → 这一刻该显示的进度。返回副本，免得调用方改到模块内的表。
 * 表里没有的阶段名（如 'toString'）退化为 idle：直接展开原型链上的值会得到
 * 没有 percent 的残缺视图。
 */
export function loadView(stage: LoadStage): LoadView {
  const key = Object.prototype.hasOwnProperty.call(STAGE_VIEW, stage) ? stage : 'idle'
  return { ...STAGE_VIEW[key] }
}

/** 百分比永远落在 0..100；非有限值退化成 0（等价于「还没开始」）。 */
export function clampPercent(n: number): number {
  if (!Number.isFinite(n)) return 0
  return Math.max(0, Math.min(100, n))
}

/**
 * 里程碑事件推进器。**单调**：进度只增不减，`done` 一旦为真就不再撤销。
 *
 * 为什么需要它：这些事件来自不同地方（main.ts 的提交 / Phaser 的 create /
 * update / 连接回调），异步顺序并不保证。比如首帧可能比「场景就绪」的回调
 * 先到，或者重连回调在遮罩已经完成后才姗姗来迟。没有这道闸，晚到的旧事件
 * 会把进度条拉回去，玩家看到进度倒退——比黑屏更让人以为游戏坏了。
 */
export function advanceView(current: LoadView, stage: LoadStage): LoadView {
  const next = loadView(stage)
  // 当前值也过一遍夹取：万一调用方塞进来一个坏掉的百分比（NaN / 250 / 负数），
  // 直接用它比较会让进度永久卡死在那个坏值上，连 worldReady 都推不动。
  const cur = clampPercent(current.percent)
  if (next.percent < cur || (current.done && !next.done)) return current
  return next
}

/** 多久没进游戏就追加一句安抚文案。demo 自创的表现参数，官方无此数值。 */
export const SLOW_LOAD_MS = 8000
const SLOW_HINT = '地图较大，仍在铺开…'

/**
 * 慢加载安抚文案。只**追加**，不替换里程碑文案，更不伪造 100%——
 * 玩家等得再久，看到的也还是当前真实阶段 + 一句「还在铺」。
 */
export function loadHint(elapsedMs: number, view: LoadView): string {
  if (shouldHide(view) || !Number.isFinite(elapsedMs) || elapsedMs < SLOW_LOAD_MS) {
    return view.label
  }
  return view.label ? `${view.label}　${SLOW_HINT}` : SLOW_HINT
}

/**
 * 遮罩的无障碍表现。屏幕阅读器要在阶段变化时听到播报（polite，不抢话），
 * 加载期间把整个区域标成 busy；系统开了「减少动效」就不跑进度条动画。
 * 都是 demo 自创的表现参数，不进协议、不进存档。
 */
export interface MaskA11y {
  live: 'polite' | 'off'
  busy: boolean
  animateBar: boolean
}

export function maskA11y(view: LoadView, reducedMotion: boolean): MaskA11y {
  const done = shouldHide(view)
  return {
    live: done ? 'off' : 'polite',
    busy: !done,
    animateBar: !reducedMotion,
  }
}

/** 世界首帧真的可看的三个前提，交给纯函数判，别散在 update 的分支里。 */
export interface ReadyGate {
  online: boolean
  needsResync: boolean
  /** 地面首帧已经烤进 RenderTexture（GameScene.groundPrimed） */
  groundBaked: boolean
}

/**
 * 能不能宣布「世界就绪」。三个条件缺一不可：少一个就还会露出深色空画布，
 * 遮罩提前摘掉等于白做。地面烤图发生在 update() 的 streamGroundTiles 里，
 * 所以这个判定必须放在那之后，而不是 update 一开头。
 */
export function canDeclareWorldReady(g: ReadyGate): boolean {
  return g.online && !g.needsResync && g.groundBaked
}

/**
 * 该不该发「世界就绪」信号：三条件门控 + 只发一次。
 * 场景实例可能被复用（init 会重置 sent），所以「发过没有」不能写死在模块里，
 * 由调用方传进来判，纯函数本身不记状态。
 */
export function shouldEmitWorldReady(sent: boolean, gate: ReadyGate): boolean {
  return !sent && canDeclareWorldReady(gate)
}

/** 遮罩能不能摘：世界首帧就绪**且**进度到 100，两个条件缺一不可。 */
export function shouldHide(view: LoadView): boolean {
  return view.done && clampPercent(view.percent) >= 100
}

/** 百分比文案。统一走夹取，非法值不会把「NaN%」写进 DOM。 */
export function percentLabel(view: LoadView): string {
  return `${clampPercent(view.percent)}%`
}

/**
 * 遮罩要写的全部 DOM 属性。把「判据」留在纯函数里：LoadMask 只管照着写，
 * 不自己算显隐与宽度；这样「何时摘遮罩」「条有多宽」在 node 下可单测。
 */
export interface MaskDecision {
  visible: boolean
  /** 进度条填充宽度，0..100 */
  barPercent: number
  label: string
  percentText: string
  /** ARIA progressbar 的 aria-valuenow */
  ariaValueNow: number
}

export function maskDecision(view: LoadView): MaskDecision {
  const barPercent = clampPercent(view.percent)
  return {
    visible: !shouldHide(view),
    barPercent,
    label: view.label,
    percentText: `${barPercent}%`,
    ariaValueNow: barPercent,
  }
}
