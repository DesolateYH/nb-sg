import { rareEliteAt } from './rareElite'

/**
 * 稀有精英公告文案 —— 服务端/客户端共用的一句提示。
 *
 * 稀有精英从 tick 轮换（shared/rareElite），公告不该两边各写一遍措辞 ——
 * 那会漂移成「 server 说苏醒、client 说躁动」。这里一处生成，谁要用谁调。
 *
 * ⚠ 文案 demo 自创：官方没有稀有精英轮换系统。
 */
export function rareEliteNotice(tick: number): string {
  const r = rareEliteAt(tick)
  if (r === null || r.name === '') return ''
  return `稀有精英现身：${r.name} · 前往追猎`
}
