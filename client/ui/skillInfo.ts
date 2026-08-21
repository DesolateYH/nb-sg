import type { AttackSpec } from '../../shared/classes'
import type { ClassId } from '../../shared/types'

/**
 * 把一条 AttackSpec 翻成人话。**几何数字一律从 spec 现算，不写死**——
 * 沿用 client/render/Effects.ts 那条铁律：改了 shared/classes.ts 的数值，
 * 技能页会自动跟着变。
 */
export interface SpecInfo {
  /** 判定原型的中文名 */
  proto: string
  /** 射程/半径这类几何，带单位 */
  range: string
  /** 原型特有的附加效果：昏迷、减速、蓄气、存活时长…… */
  extra: string[]
}

export function describeSpec(spec: AttackSpec): SpecInfo {
  switch (spec.kind) {
    case 'targeted': {
      const extra: string[] = []
      if (spec.stun) extra.push(`昏迷 ${spec.stun} 秒`)
      return { proto: '锁定必中', range: `射程 ${spec.range}`, extra }
    }
    case 'self_aoe':
      return {
        proto: '自身圆形群攻',
        range: `半径 ${spec.radius}`,
        extra: [`击退 ${spec.knockback}`],
      }
    case 'projectile': {
      const extra = [`弹速 ${spec.speed}`]
      if (spec.slow) extra.push(`减速 ${spec.slow} 秒`)
      return { proto: '追踪弹道', range: `射程 ${spec.maxRange}`, extra }
    }
    case 'ground_aoe':
      return {
        proto: '点地圆形群攻',
        range: `射程 ${spec.range} · 半径 ${spec.radius}`,
        extra: [`蓄气 ${spec.castTime} 秒`],
      }
    case 'line_aoe':
      return {
        proto: '前方线形群攻',
        range: `线长 ${spec.range} · 线宽 ${spec.width}`,
        extra: [`减速 ${spec.slow} 秒`],
      }
    case 'arrow_field':
      return {
        proto: '阵法·自动攻击',
        range: `放置距离 ${spec.range} · 半径 ${spec.radius}`,
        extra: [
          `每 ${spec.interval} 秒射一次，存活 ${spec.duration} 秒`,
          '一人同时只有一座（官方规则）',
        ],
      }
    case 'ally_regen':
      return {
        proto: '己方单体再生',
        range: `射程 ${spec.range}`,
        extra: [`每 ${spec.interval} 秒回 ${spec.amount} 点，持续 ${spec.duration} 秒`],
      }
    case 'ally_area':
      return {
        proto: '群体瞬回',
        range: `半径 ${spec.radius}`,
        extra: [`回复 ${spec.heal} 点`],
      }
  }
}

/** 一招在官方资料站上的级别与攻击距离。距离没公布的写 null */
export interface OfficialMove {
  level: number
  range: number | null
}

/**
 * 官方资料站公布的级别与攻击距离。**故意与 shared/classes.ts 分开写一份**：
 * 那边存的是 ×0.8 之后的像素值，这边存的是官方原值，技能页要同时显示两者。
 * 出处逐条见 docs/superpowers/reference/qq-sanguo-official-data.md 第 3、3.5、3.6 节；
 * 距离的 ×0.8 缩放关系由 tests/classes.test.ts 的 OFFICIAL 表独立守着。
 */
export const OFFICIAL_MOVE: Record<ClassId, { attack: OfficialMove; skill: OfficialMove }> = {
  // 横剑击 1 级 / 剑荡八荒 25 级
  jianshi: { attack: { level: 1, range: 75 }, skill: { level: 25, range: 75 } },
  // 开山斧 / 霸王斧 都是 1 级，霸王斧官方明写「招式使用时间间隔18秒」
  haojie: { attack: { level: 1, range: 75 }, skill: { level: 1, range: 75 } },
  yinyangshi: { attack: { level: 1, range: 280 }, skill: { level: 1, range: 280 } },
  // 真元入体是 5 级，官方**没公布**攻击距离
  xianshushi: { attack: { level: 1, range: 210 }, skill: { level: 5, range: null } },
  huanling: { attack: { level: 1, range: 240 }, skill: { level: 5, range: 260 } },
  // 白羽箭 330 是全游戏最远；箭阵是阵法，官方不公布距离
  youxia: { attack: { level: 1, range: 330 }, skill: { level: 1, range: null } },
}
