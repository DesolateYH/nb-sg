/**
 * 传闻报酬 —— 证实一条消息后能拿到的赏钱与声望，纯数据。
 *
 * ⚠ 报酬数值 demo 自创。不进协议存档。
 */
export interface RumorReward {
  wuzhu: number
  rep: number
}

export const REWARDS: Record<string, RumorReward> = {
  '旧道': { wuzhu: 40, rep: 6 },
  '残玉': { wuzhu: 25, rep: 4 },
  '守字碑': { wuzhu: 60, rep: 10 },
}

const has = (v: unknown): v is string =>
  typeof v === 'string' && Object.prototype.hasOwnProperty.call(REWARDS, v)
const find = (id: unknown): RumorReward | null => has(id) ? { ...REWARDS[id] } : null

/** 报酬（副本），未知给 null */
export function rewardOf(id: unknown): RumorReward | null {
  return find(id)
}

/** 领取报酬，未知给全 0 */
export function claimReward(id: unknown): RumorReward {
  return find(id) ?? { wuzhu: 0, rep: 0 }
}

/** 是否有报酬 */
export function isRewarded(id: unknown): boolean {
  return has(id)
}

/** 全部有报酬的传闻 */
export function rewardRumors(): string[] {
  return Object.keys(REWARDS)
}

/** 一行可读，未知给空串 */
export function rewardLine(id: unknown): string {
  const r = find(id)
  return r ? `${id}：${r.wuzhu} 五铢、${r.rep} 声望` : ''
}
