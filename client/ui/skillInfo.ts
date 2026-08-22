import type { AttackSpec } from '../../shared/classes'
import { STATUSES, type StatusApply } from '../../shared/status'
import type { ClassId } from '../../shared/types'

/**
 * 把 applies 翻成人话。名字、跳间隔、效果类别一律取自状态目录
 * ——沿用「几何数字从 spec 现算」的同一条铁律，不在这儿写第二份状态说明。
 */
function describeApplies(list: StatusApply[] | undefined): string[] {
  if (!list) return []
  return list.map((a) => {
    const def = STATUSES[a.id]
    switch (def.effect) {
      case 'dot':
        return `${def.name} 每 ${def.interval} 秒 −${a.mag ?? 0}，持续 ${a.duration} 秒`
      case 'regen':
        return `${def.name} 每 ${def.interval} 秒 +${a.mag ?? 0}，持续 ${a.duration} 秒`
      case 'moveMul':
        return `${def.name} 移速 ×${a.mag ?? 1}，持续 ${a.duration} 秒`
      case 'actionBlock':
        return `${def.name} ${a.duration} 秒`
    }
  })
}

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
    case 'targeted':
      return {
        proto: '锁定必中',
        range: `射程 ${spec.range}`,
        extra: describeApplies(spec.applies),
      }
    case 'self_aoe':
      return {
        proto: '自身圆形群攻',
        range: `半径 ${spec.radius}`,
        extra: [`击退 ${spec.knockback}`],
      }
    case 'projectile':
      return {
        proto: '追踪弹道',
        range: `射程 ${spec.maxRange}`,
        extra: [`弹速 ${spec.speed}`, ...describeApplies(spec.applies)],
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
        extra: describeApplies(spec.applies),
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
    case 'ally_buff':
      return {
        proto: '己方单体增益',
        range: `射程 ${spec.range}`,
        extra: describeApplies(spec.applies),
      }
    case 'ally_heal':
      return {
        proto: '己方单体瞬回',
        range: `射程 ${spec.range}`,
        extra: [`回复 ${spec.heal} 点`],
      }
    case 'dispel':
      return {
        proto: '清除不利状态',
        range: `半径 ${spec.radius}`,
        extra: ['清掉范围内己方的全部不利异常'],
      }
    case 'trap_field':
      return {
        proto: '阵法·陷阱',
        range: `放置距离 ${spec.range} · 半径 ${spec.radius}`,
        extra: [
          `存活 ${spec.duration} 秒`,
          '敌人触碰即触发，阵法随即消失（官方规则）',
          ...describeApplies(spec.applies),
        ],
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
