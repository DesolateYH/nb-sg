/**
 * 世界编年时间线 —— 十二条「史官简记」按 tick 缓缓推进，给世界一条可读的时间轴。
 *
 * 为什么要做：`worldChronicle` 是按玩家里程碑解锁的背景章节，这里补一条「世界自己的
 * 时间」——不论玩家做什么，谷里的年月照走。两句都从 tick 现算，同一 tick 两端同值，
 * 不进协议、不进存档。每 5 分钟翻一条，一整轮 60 分钟。
 *
 * ⚠ 周期与全部编年条目是 demo 自创（官方无世界时间线）。
 */
import { TICK_RATE } from '../constants'

/** 每条编年持续 300 秒 = 5 分钟。demo 自创 */
export const TICKS_PER_ENTRY = 300 * TICK_RATE

export interface TimelineEntry {
  year: string
  text: string
}

export const TIMELINE: readonly TimelineEntry[] = [
  { year: '谷历元年', text: '隐者入谷种竹，谷口始有茅屋。' },
  { year: '谷历二年', text: '竹海成片，山民称之为幽篁里。' },
  { year: '谷历三年', text: '山腹涌水，绕谷半圈，潏水湾成形。' },
  { year: '谷历五年', text: '筏帮兴起，溪谷设了四处水驿。' },
  { year: '谷历七年', text: '谷外修起城垣，旧垣墟一时繁华。' },
  { year: '谷历九年', text: '城废，断墙与汉阙留了下来。' },
  { year: '谷历十一年', text: '守陵人入旧垣墟，立碑记「守」。' },
  { year: '谷历十三年', text: '谷壁连年崩落，碎石堆成崩石原。' },
  { year: '谷历十五年', text: '赤铁矿脉被发现，矿徒沿壁而居。' },
  { year: '谷历十七年', text: '六只守关精英现身，守着矿下旧道。' },
  { year: '谷历十九年', text: '九座驿站连成网，谷内外往来渐频。' },
  { year: '谷历廿年', text: '货郎与铁匠在谷口扎下摊子，直到今日。' },
] as const

function safeIndex(tick: number): number {
  if (!Number.isFinite(tick) || tick < 0 || !Number.isInteger(tick)) return 0
  return Math.floor(tick / TICKS_PER_ENTRY) % TIMELINE.length
}

export function timelineAt(tick: number): TimelineEntry {
  return { ...TIMELINE[safeIndex(tick)] }
}

export function timelineText(tick: number): string {
  const e = timelineAt(tick)
  return `${e.year} · ${e.text}`
}
