import { JINCHUANGYAO_HEAL } from './constants'
import { equipOf, PART_NAME } from './equip'
import type { ItemId } from './types'

export type ItemKind = 'currency' | 'consumable' | 'material' | 'equip'

/**
 * 用掉一个道具会发生什么。
 *
 * 在这之前，`handleUseItem` 对**任何** consumable 都写死 `hp + JINCHUANGYAO_HEAL`
 * ——那时全表只有金创药一个消耗品，所以看不出问题。回城符要接进来的那一刻
 * 就必须先有这张表，否则第二个消耗品只能靠在服务端写 if-else 分支。
 */
export type ItemUse =
  | { kind: 'heal'; amount: number }
  /** 回城：传送回中心村。原作的回城符就是干这个的 */
  | { kind: 'recall' }

export interface ItemDef {
  id: ItemId
  name: string
  kind: ItemKind
  stackable: boolean
  /**
   * **有这一条 ⟺ kind === 'consumable'**，两边是同一批，由 tests/recall.test.ts
   * 断言。分开写的话会出现「背包里看得见按钮、点了什么都不发生」的道具。
   */
  use?: ItemUse
}

/** 全部取自《QQ三国》巴郡东郊三种怪的真实掉落 */
export const ITEMS: Record<ItemId, ItemDef> = {
  wuzhu: { id: 'wuzhu', name: '五铢', kind: 'currency', stackable: true },
  jinchuangyao: {
    id: 'jinchuangyao', name: '金创药', kind: 'consumable', stackable: true,
    use: { kind: 'heal', amount: JINCHUANGYAO_HEAL },
  },
  xiaoducang: { id: 'xiaoducang', name: '小毒囊', kind: 'material', stackable: true },
  qingshedan: { id: 'qingshedan', name: '青蛇胆', kind: 'material', stackable: true },
  dongwupi: { id: 'dongwupi', name: '动物皮', kind: 'material', stackable: true },
  diaopi: { id: 'diaopi', name: '貂皮', kind: 'material', stackable: true },
  // ── 采集物。四带各一样，采集点见 shared/gather.ts。
  // 和掉落材料一样，去处是货郎 —— 一件只能拿不能用的东西是背包里的死物 ──
  zhusun: { id: 'zhusun', name: '竹笋', kind: 'material', stackable: true },
  lugen: { id: 'lugen', name: '芦根', kind: 'material', stackable: true },
  canyu: { id: 'canyu', name: '残玉', kind: 'material', stackable: true },
  chitiekuang: { id: 'chitiekuang', name: '赤铁矿', kind: 'material', stackable: true },
  // 回城符原来挂在 material 下，掉了也用不了 —— 一张名字里就写着用途的符
  // 躺在背包里当杂物，是这张表最刺眼的一条
  huichengfu: {
    id: 'huichengfu', name: '回城符', kind: 'consumable', stackable: true,
    use: { kind: 'recall' },
  },
  // ── 装备。属性与部位在 shared/equip.ts，这里只登记名字与种类。
  // 一律不可堆叠：两把一模一样的剑叠在一格里，穿哪一把说不清 ──────
  tiejian: { id: 'tiejian', name: '铁剑', kind: 'equip', stackable: false },
  taomuzhang: { id: 'taomuzhang', name: '桃木杖', kind: 'equip', stackable: false },
  jingtiedao: { id: 'jingtiedao', name: '精铁长刀', kind: 'equip', stackable: false },
  xuanyuzhang: { id: 'xuanyuzhang', name: '玄玉杖', kind: 'equip', stackable: false },
  bujia: { id: 'bujia', name: '布甲', kind: 'equip', stackable: false },
  pijia: { id: 'pijia', name: '皮甲', kind: 'equip', stackable: false },
  yupei: { id: 'yupei', name: '玉佩', kind: 'equip', stackable: false },
  huyufu: { id: 'huyufu', name: '护玉符', kind: 'equip', stackable: false },
  // 打造出来的三件。货郎不卖，只能在铁匠那儿造，见 shared/craft.ts
  chitiezhongjian: { id: 'chitiezhongjian', name: '赤铁重剑', kind: 'equip', stackable: false },
  canyufuzhang: { id: 'canyufuzhang', name: '残玉浮杖', kind: 'equip', stackable: false },
  xuanshihuxin: { id: 'xuanshihuxin', name: '玄石护心镜', kind: 'equip', stackable: false },

  // 秘籍在第 2 轮降级成普通材料：招式改成按等级解锁，秘籍不再解锁任何东西。
  // 掉落表里保留，第 4 轮的 NPC 商店会收它们。老玩家背包里已有的秘籍
  // 因此变成杂物，但不会报错
  mj_zhenyuanruti: { id: 'mj_zhenyuanruti', name: '真元入体秘籍', kind: 'material', stackable: false },
  mj_jiandangbahuang: { id: 'mj_jiandangbahuang', name: '剑荡八荒秘籍', kind: 'material', stackable: false },
  mj_bawangfu: { id: 'mj_bawangfu', name: '霸王斧秘籍', kind: 'material', stackable: false },
  mj_kuangyanyong: { id: 'mj_kuangyanyong', name: '狂炎涌秘籍', kind: 'material', stackable: false },
  mj_lingmaijieluo: { id: 'mj_lingmaijieluo', name: '灵脉结络秘籍', kind: 'material', stackable: false },
  mj_jianzhen: { id: 'mj_jianzhen', name: '箭阵秘籍', kind: 'material', stackable: false },

  // ── 生活职业加工链的产物。全部 ⚠ demo 自创（官方生活技能无考据数值）。
  // 半成品与副产品都是 material：能卖、能继续当下一张方子的料；
  // 回春散是 consumable，直接复用 handleUseItem 既有的 heal 用法 ──────
  zhusi: { id: 'zhusi', name: '竹丝', kind: 'material', stackable: true },
  lugao: { id: 'lugao', name: '芦膏', kind: 'material', stackable: true },
  yufen: { id: 'yufen', name: '玉粉', kind: 'material', stackable: true },
  tieding: { id: 'tieding', name: '铁锭', kind: 'material', stackable: true },
  huichunsan: {
    id: 'huichunsan', name: '回春散', kind: 'consumable', stackable: true,
    use: { kind: 'heal', amount: 120 }, // ⚠ demo 自创：比金创药(100)高一档
  },
  yufu: { id: 'yufu', name: '玉符', kind: 'material', stackable: true },
  zhuxie: { id: 'zhuxie', name: '竹屑', kind: 'material', stackable: true },
  luzha: { id: 'luzha', name: '芦渣', kind: 'material', stackable: true },
  suiyu: { id: 'suiyu', name: '碎玉', kind: 'material', stackable: true },
  kuangzha: { id: 'kuangzha', name: '矿渣', kind: 'material', stackable: true },
}

/**
 * 查名字。id 可能来自存档或协议，认不出时给一句中文兜底而不是抛错：
 * 一个坏 id 不该让整条提示 / 整页背包崩掉。原型链上的名字同样不算数。
 */
export function itemName(id: ItemId): string {
  // id 必须是字符串：['wuzhu'] 这类数组在查表时会 ToPropertyKey 转成
  // 'wuzhu' 字符串，从而绕过校验并查到真名字
  if (typeof id !== 'string') return '未知物品'
  if (!Object.prototype.hasOwnProperty.call(ITEMS, id)) return '未知物品'
  return ITEMS[id].name
}

/**
 * 自动拾取时**要不要为该物品刷一行字**，以及刷什么。
 *
 * 原来自动拾取只出声，地上那一闪捡到了什么全凭音效猜 —— 装备与秘籍这类
 * 「捡到就该知道」的东西尤其吃亏。但也不能什么都刷：一只精英滚两遍掉落表，
 * 钱 / 药 / 材料一趟六件，每行都报就成刷屏。只报**值得停下看一眼**的：
 * 装备、秘籍、回城符。钱和药有音、材料有图标，不必再占一行。
 *
 * 纯函数，两端共用同一份判据；坏 id 与原型链键返回空串。
 */
export function pickupNoticeText(id: ItemId): string {
  if (typeof id !== 'string'
    || !Object.prototype.hasOwnProperty.call(ITEMS, id)) return ''
  const def = ITEMS[id]
  const notable = def.kind === 'equip' || id === 'huichengfu' || id.startsWith('mj_')
  return notable ? `拾得 ${def.name}` : ''
}

/**
 * 一件东西「是什么、有什么用」的统一说明，供背包与商店的悬停提示共用。
 * 名字 / 种类 / 用法 / 装备信息都从既有表里现取，不另写一份会 drift 的文案。
 * 认不出的 id 返回 null（与 equipOf / bountyOf 同口径）。
 */
export interface ItemDetail {
  name: string
  kind: ItemKind
  kindLabel: string
  /** 消耗品的用法；其余为空 */
  useText: string
  /** 装备的部位、门槛与加成；其余为空 */
  equipText: string
}

const KIND_LABEL: Record<ItemKind, string> = {
  currency: '货币', consumable: '消耗品', material: '材料', equip: '装备',
}
const ATTR_LABEL: Record<string, string> = {
  wuli: '武力', zhili: '智力', tizhi: '体质', minjie: '敏捷',
}

export function itemDetail(id: ItemId): ItemDetail | null {
  if (typeof id !== 'string'
    || !Object.prototype.hasOwnProperty.call(ITEMS, id)) return null
  const def = ITEMS[id]
  let useText = ''
  if (def.use) {
    useText = def.use.kind === 'heal'
      ? `恢复 ${def.use.amount} 点生命`
      : '传回中心村'
  }
  let equipText = ''
  const eq = equipOf(id)
  if (eq) {
    const bonus = (Object.entries(eq.bonus) as [string, number][])
      .map(([k, n]) => `${ATTR_LABEL[k] ?? k} +${n}`).join(' ')
    equipText = `${PART_NAME[eq.part]} · ${eq.level} 级 · ${bonus}`
  }
  return { name: def.name, kind: def.kind, kindLabel: KIND_LABEL[def.kind], useText, equipText }
}
