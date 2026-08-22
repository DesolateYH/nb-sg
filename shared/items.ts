import type { ItemId } from './types'

export type ItemKind = 'currency' | 'consumable' | 'material'

export interface ItemDef {
  id: ItemId
  name: string
  kind: ItemKind
  stackable: boolean
}

/** 全部取自《QQ三国》巴郡东郊三种怪的真实掉落 */
export const ITEMS: Record<ItemId, ItemDef> = {
  wuzhu: { id: 'wuzhu', name: '五铢', kind: 'currency', stackable: true },
  jinchuangyao: { id: 'jinchuangyao', name: '金创药', kind: 'consumable', stackable: true },
  xiaoducang: { id: 'xiaoducang', name: '小毒囊', kind: 'material', stackable: true },
  qingshedan: { id: 'qingshedan', name: '青蛇胆', kind: 'material', stackable: true },
  dongwupi: { id: 'dongwupi', name: '动物皮', kind: 'material', stackable: true },
  diaopi: { id: 'diaopi', name: '貂皮', kind: 'material', stackable: true },
  huichengfu: { id: 'huichengfu', name: '回城符', kind: 'material', stackable: true },
  // 秘籍在第 2 轮降级成普通材料：招式改成按等级解锁，秘籍不再解锁任何东西。
  // 掉落表里保留，第 4 轮的 NPC 商店会收它们。老玩家背包里已有的秘籍
  // 因此变成杂物，但不会报错
  mj_zhenyuanruti: { id: 'mj_zhenyuanruti', name: '真元入体秘籍', kind: 'material', stackable: false },
  mj_jiandangbahuang: { id: 'mj_jiandangbahuang', name: '剑荡八荒秘籍', kind: 'material', stackable: false },
  mj_bawangfu: { id: 'mj_bawangfu', name: '霸王斧秘籍', kind: 'material', stackable: false },
  mj_kuangyanyong: { id: 'mj_kuangyanyong', name: '狂炎涌秘籍', kind: 'material', stackable: false },
  mj_lingmaijieluo: { id: 'mj_lingmaijieluo', name: '灵脉结络秘籍', kind: 'material', stackable: false },
  mj_jianzhen: { id: 'mj_jianzhen', name: '箭阵秘籍', kind: 'material', stackable: false },
}

export function itemName(id: ItemId): string {
  return ITEMS[id].name
}
