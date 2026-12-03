/**
 * 贡献称号阶梯说明（纯派生，成员名片的「称号怎么来」帮助文字）。
 *
 * 从 CONTRIBUTION_TITLE_TIERS 逐档生成一行「称号：贡献 N 起」，从低到高排。
 * 不进协议、不进存档。
 */
import { CONTRIBUTION_TITLE_TIERS } from './guildMemberTitle'

export function titleLadderLines(): string[] {
  return CONTRIBUTION_TITLE_TIERS.map((t) => `${t.title}：贡献 ${t.min} 起`)
}
