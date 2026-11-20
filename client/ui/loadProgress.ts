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
  worldReady: { percent: 100, label: '一切就绪', done: true },
}

/** 里程碑 → 这一刻该显示的进度。返回副本，免得调用方改到模块内的表。 */
export function loadView(stage: LoadStage): LoadView {
  return { ...STAGE_VIEW[stage] }
}
