/**
 * 访客迎客语（纯派生，访客进门时主人家园给的一句话）。
 *
 * 按主人家园的繁荣度（prosperity）分三档，每档一句迎客语。空布局按 0 算，落在最低档。
 * 不进协议、不进存档。⚠ 三档门槛（6 / 20）与迎客语是 demo 自创。
 */
import { prosperity } from './expansion'
import type { HomesteadLayout } from './types'

export interface WelcomeTier {
  min: number
  text: string
}

/** 门槛严格递增，第一档从 0 起。⚠ demo 自创 */
export const WELCOME_TIERS: WelcomeTier[] = [
  { min: 0, text: '门前清静，请进' },
  { min: 6, text: '院里有些热闹，快请进' },
  { min: 20, text: '家业兴旺，贵客临门' },
]

export function welcomeLine(layout: HomesteadLayout | null | undefined): string {
  const p = prosperity(layout)
  let text = WELCOME_TIERS[0].text
  for (const t of WELCOME_TIERS) {
    if (p >= t.min) text = t.text
  }
  return text
}
