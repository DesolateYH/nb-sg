/**
 * 图鉴故事 / 趣闻 —— 每条图鉴点亮后读到的那一小段文字。
 *
 * 名字、部位、等级、车费**不在这里另抄**：装备从 EQUIPS / ITEMS 现取，地标从
 * WAYSTATIONS 现取，只有怪物与采集物那几段解说词是 demo 自创的。改了源表，
 * 文案里的数字自动跟着变，不会出现「图鉴说 6 级、装备表已改成 12 级」。
 *
 * ⚠ 所有解说词与趣闻都是 demo 自创（官方没有图鉴文案），只 borrowed 名字和数值。
 */
import { CODEX_ENTRIES, type CodexEntry } from './codexIndex'
import { equipOf, PART_NAME } from './equip'
import { waystationOf } from './waystation'

export interface CodexLore {
  title: string
  body: string
  trivia: string
}

/** 怪物与采集物的解说词。key 是 entry.sourceId */
const LORE: Record<string, { body: string; trivia: string }> = {
  zhuyeqing: {
    body: '巴郡东郊最常见的蛇，竹叶一样的青色，常在内环草丛里探出头。',
    trivia: '咬中会上毒；它身上既有小毒囊与青蛇胆，也常掉五铢。',
  },
  xiaomihou: {
    body: '中环的猕猴，比竹叶青机灵，跑起来一窜一窜的。',
    trivia: '皮毛能做行囊；偶有剑荡八荒与霸王斧秘籍从它这里流出来。',
  },
  hongdiao: {
    body: '外环的红貂，毛色像烧过的赤褐，守关精英也常是它的同类。',
    trivia: '狂炎涌秘籍与原作一致，正是从红貂身上掉；貂皮也出自它。',
  },
  xiaohongzhu: {
    body: '乱石岗下来的小红猪，重甲一样撞过来，比红貂还慢半拍。',
    trivia: '野猪岭出回城符的说法落到它身上：跑这一趟，回程的路费就有了。',
  },
  elite: {
    body: '贴着谷壁的守关者。它站在那里，本身就是「往外走」的理由。',
    trivia: '每四次出手会换成一记带起手的范围重击——看得出，也躲得开。',
  },
  zhusun: {
    body: '竹笋，竹林带的物产，走近按 E 就能收一把。',
    trivia: '一路上的零碎收入，聚起来正好够打造一件像样的东西。',
  },
  lugen: {
    body: '芦根，溪谷水边的物产。',
    trivia: '采集没有风险，收益比同带掉落低一档——这是路上的事，不是站着刷的事。',
  },
  canyu: {
    body: '残玉，古迹带碎石缝里捡得到的东西。',
    trivia: '越往外越值钱；货郎收，铁匠也能拿它做点别的。',
  },
  chitiekuang: {
    body: '赤铁矿，乱石岗的深处埋着。',
    trivia: '要走到图边才采得到，打造那几件货郎不卖的兵器就靠它。',
  },
}

function has(obj: object, key: string): boolean {
  return Object.prototype.hasOwnProperty.call(obj, key)
}

/** 按分类把既有数据读成文案。认不出就返回 null，绝不编造 */
function generated(e: CodexEntry): CodexLore | null {
  if (e.category === 'equip') {
    const eq = equipOf(e.sourceId as never)
    if (!eq) return null
    const bonus = (Object.entries(eq.bonus) as [string, number][])
      .map(([k, n]) => `${k} +${n}`).join(' ')
    return {
      title: `${e.name}·器物`,
      body: `${e.name}是${PART_NAME[eq.part]}，${eq.level} 级可用。`,
      trivia: bonus ? `穿上它：${bonus}。` : '一件朴素的家伙。',
    }
  }
  if (e.category === 'landmark') {
    const w = waystationOf(e.sourceId)
    if (!w) return null
    const zone = w.id === 'cun' ? '中心村' : w.id.startsWith('guji') ? '古迹' : '溪谷'
    return {
      title: `${w.name}·驿`,
      body: `${w.name}立在${zone}，走到碑前就算踏勘过。`,
      trivia: `传送到这里的车费是 ${w.fee} 五铢。`,
    }
  }
  return null
}

/** 取一条图鉴的趣闻。坏条目 / 认不出的 sourceId 一律 null */
export function codexLoreOf(entry: CodexEntry | null | undefined): CodexLore | null {
  if (!entry || typeof entry !== 'object') return null
  const id = entry.sourceId
  if (typeof id !== 'string' || id === '__proto__' || id === 'constructor') return null
  if (has(LORE, id)) {
    const l = LORE[id]
    return { title: `${entry.name}·志`, body: l.body, trivia: l.trivia }
  }
  return generated(entry)
}

/** 一行文案：正文 + 趣闻。坏条目给空串，调用方据此不画这一行 */
export function codexLoreText(entry: CodexEntry | null | undefined): string {
  const l = codexLoreOf(entry)
  return l ? `${l.body} ${l.trivia}` : ''
}

/** 全量趣闻，顺序与图鉴索引一致；每条都能取到 */
export function allCodexLore(): { id: string; title: string; body: string; trivia: string }[] {
  return CODEX_ENTRIES.map((e) => ({ id: e.id, ...codexLoreOf(e)! }))
}
