/**
 * NPC 口吻声线 —— 由身份档案的性格派生说话风格、语速与轻重。
 *
 * 性格 → 声线的映射 demo 自创；纯数据、两端现算、不进协议存档。
 */
import { NPC_PROFILES } from './npcIdentity'

export interface Voice {
  style: string
  pace: number
  soft: boolean
}

/** 性格 → 声线。未收录的性格退化到第一条 */
export const VOICE_STYLES: Record<string, Voice> = {
  '精明爽朗': { style: '爽利', pace: 3, soft: false },
  '沉稳寡言': { style: '低沉', pace: 1, soft: true },
  '絮叨热心': { style: '絮叨', pace: 4, soft: false },
}

const findNpc = (id: unknown) =>
  typeof id === 'string' ? NPC_PROFILES.find((p) => p.id === id) ?? null : null

const fallback: Voice = VOICE_STYLES['精明爽朗']

/** 声线，未知 id 给 null */
export function voiceOf(id: unknown): Voice | null {
  const p = findNpc(id)
  if (!p) return null
  const v = Object.prototype.hasOwnProperty.call(VOICE_STYLES, p.temperament)
    ? VOICE_STYLES[p.temperament]
    : fallback
  return { ...v }
}

/** 语速数值，未知 id 给 0 */
export function paceOf(id: unknown): number {
  const v = voiceOf(id)
  return v ? v.pace : 0
}

/** 是否轻声细语，未知 id 给假 */
export function isSoftSpoken(id: unknown): boolean {
  const v = voiceOf(id)
  return v ? v.soft : false
}

/** 一行可读：「说话style（pace）」，未知给空串 */
export function voiceLine(id: unknown): string {
  const v = voiceOf(id)
  return v ? `说话${v.style}（语速 ${v.pace}）` : ''
}

/** 短标签「风格·快慢」，未知给空串 */
export function voiceTag(id: unknown): string {
  const v = voiceOf(id)
  if (!v) return ''
  const speed = v.pace >= 3 ? '快' : v.pace <= 1 ? '慢' : '中'
  return `${v.style}·${speed}`
}
