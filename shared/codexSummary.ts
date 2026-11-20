/**
 * 图鉴总结 —— 把收集进度压成八行可读的摘要，供人物页/分享用。
 *
 * 和 statsLines 同一套路：label / value / desc 三列纯数据，谁要画就用同一份。
 * 全部从已有的图鉴派生函数现取，坏输入也给出确定的 0 值，不抛、不漏 NaN。
 */
import { CODEX_CATEGORIES, type CodexCategory } from './codexIndex'
import { codexProgress, type CodexInput } from './codexProgress'
import { CODEX_SETS, setCollection } from './codexSetBonus'
import { rewardSummary } from './codexReward'
import { nextCodexTarget } from './codexHints'

export interface CodexSummaryLine {
  label: string
  value: string
  desc: string
}

const CATEGORY_LABEL: Record<CodexCategory, string> = {
  mob: '怪物', equip: '装备', gather: '采集', landmark: '地标',
}

/** 八行摘要：总览、四类、套装、奖励、下一目标 */
export function codexSummaryLines(input: CodexInput | null | undefined): CodexSummaryLine[] {
  const p = codexProgress(input)
  const sets = setCollection(input).filter((s) => s.complete).length
  const rewards = rewardSummary(p)
  const target = nextCodexTarget(input)
  const lines: CodexSummaryLine[] = [
    { label: '图鉴', value: `${p.lit}/${p.total}`, desc: `点亮 ${p.percent}%` },
  ]
  for (const c of CODEX_CATEGORIES) {
    const n = p.byCategory[c]
    lines.push({ label: CATEGORY_LABEL[c], value: `${n.lit}/${n.total}`, desc: '已点亮' })
  }
  lines.push({ label: '套装', value: `${sets}/${CODEX_SETS.length}`, desc: '已集齐' })
  lines.push({ label: '奖励', value: `${rewards.reached}/${rewards.total}`, desc: '已达标' })
  lines.push({ label: '下一目标', value: target ? target.name : '—', desc: '最省事的一条' })
  return lines
}

/** 一行一条，拼成可直接复制的分享文本。坏输入也不会出现 NaN / undefined */
export function codexShareText(input: CodexInput | null | undefined): string {
  return codexSummaryLines(input)
    .map((l) => `${l.label}：${l.value}（${l.desc}）`)
    .join('\n')
}
