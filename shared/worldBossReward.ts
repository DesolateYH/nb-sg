import { MOBS } from './mobs'
import type { WorldBoss } from './worldBoss'

/**
 * 世界 BOSS 奖励 —— 把 BOSS 的倍率落成经验/五铢/掉落次数。
 *
 * 纯派生：BOSS 从 tick 来，奖励从 BOSS 与参与人数来，不进协议、不落存档。
 * 服务端打死 BOSS 时用 `bossBaseReward` 算池子、用 `bossRewardShare` 分账，
 * 再走已有的经验结算与掉落通道；客户端用同一对函数画"这一下值多少"。
 *
 * 分红**一律向下取整**：两人各拿 floor(base/2)，宁可少发一点也不多发 ——
 * 向上取整等于每次多人击杀都凭空多印经验，是经济上唯一的硬伤。
 * 贡献比被 clamp 到 [0,1]，非法分母（0/负/NaN/∞）归零，不让脏值漏进背包。
 *
 * ⚠ 等级加成系数、五铢基数与分红规则都是 demo 自创：官方没有世界 BOSS，
 * 量级压在"一趟值得、但不破坏升级曲线"。
 */

export interface BossReward {
  exp: number
  wuzhu: number
  dropRolls: number
}

const ZERO: BossReward = { exp: 0, wuzhu: 0, dropRolls: 0 }

/** 这一只 BOSS 的基础奖池；没有 BOSS 时全零 */
export function bossBaseReward(boss: WorldBoss | null, level: number): BossReward {
  if (!boss) return { ...ZERO }
  const lv = Number.isFinite(level) && level > 0 ? Math.min(100, Math.floor(level)) : 0
  const mob = MOBS[boss.mobType]
  const baseExp = mob ? mob.exp : 0
  return {
    exp: Math.round(baseExp * boss.expMul * (1 + lv * 0.05)),
    wuzhu: 80 + lv * 12,
    dropRolls: boss.dropRolls,
  }
}

/**
 * 按贡献比从奖池里切一份。`my`/`total` 都是计数（伤害、击杀或人头都行），
 * 调用方自己决定口径；这里只保证份额落在 [0,1] 且各字段是非负整数。
 */
export function bossRewardShare(base: BossReward, my: number, total: number): BossReward {
  if (!Number.isFinite(my) || !Number.isFinite(total) || total <= 0 || my <= 0) {
    return { ...ZERO }
  }
  const ratio = Math.min(1, my / total)
  return {
    exp: Math.floor(base.exp * ratio),
    wuzhu: Math.floor(base.wuzhu * ratio),
    dropRolls: Math.floor(base.dropRolls * ratio),
  }
}
