/**
 * 组队收益读数：队伍人数下的均分与总量，复用 partySharePreview。
 */
import { partySharePreview } from '../party'

export function partyAdvice(amount: unknown, members: unknown) {
  return partySharePreview(amount as number, members as number)
}
