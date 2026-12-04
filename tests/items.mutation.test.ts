import { describe, it, expect } from 'vitest'
import { ITEMS } from '../shared/items'

// 变异硬化：可堆叠与否决定背包合并与容量，是逐件的契约。
// 逐个钉住 stackable 标记（装备与秘籍不可堆叠，货币、材料、消耗品可堆叠）。
const STACKABLE: Record<string, boolean> = {
  wuzhu: true, jinchuangyao: true, xiaoducang: true, qingshedan: true, dongwupi: true,
  diaopi: true, zhusun: true, lugen: true, canyu: true, chitiekuang: true, huichengfu: true,
  tiejian: false, taomuzhang: false, jingtiedao: false, xuanyuzhang: false, bujia: false,
  pijia: false, yupei: false, huyufu: false, chitiezhongjian: false, canyufuzhang: false,
  xuanshihuxin: false, mj_zhenyuanruti: false, mj_jiandangbahuang: false, mj_bawangfu: false,
  mj_kuangyanyong: false, mj_lingmaijieluo: false, mj_jianzhen: false,
  zhusi: true, lugao: true, yufen: true, tieding: true, huichunsan: true, yufu: true,
  zhuxie: true, luzha: true, suiyu: true, kuangzha: true,
}

describe('items 变异硬化', () => {
  it('每件物品的 stackable 与契约一致（装备与秘籍不堆叠，其余可堆叠）', () => {
    const table = ITEMS as unknown as Record<string, { stackable: boolean }>
    for (const [id, flag] of Object.entries(STACKABLE)) {
      expect(Object.prototype.hasOwnProperty.call(table, id), id).toBe(true)
      expect(table[id]!.stackable, id).toBe(flag)
    }
  })
})
