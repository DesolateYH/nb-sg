/**
 * 怪物风物志 —— 四种怪各补一段「山民怎么看它」的生态观察与一句猎人名言。
 *
 * 为什么要做：图鉴点亮告诉你「见过这只怪」，风物志告诉你「它是怎样的活物」。
 * 竹叶青的青、红貂的尾、小猕猴的立姿在渲染层已经画出来了，这里把那些形状翻译成
 * 可读写的话，让玩家在打怪之外多一层观察世界的理由。名字与数值仍从 MOBS 现取，
 * 不另抄；纯数据，不进协议与存档。
 *
 * ⚠ 全部风物与名言是 demo 自创（官方缺怪物生态文案）。
 */
import { MOBS } from '../mobs'

export const MOB_TYPES: readonly string[] = Object.keys(MOBS)

export interface Folklore {
  type: string
  name: string
  habitat: string
  text: string
  quote: string
}

const LORE: Record<string, { habitat: string; text: string; quote: string }> = {
  zhuyeqing: {
    habitat: '竹林',
    text: '竹叶青盘在竹枝上，青得和叶子融为一体。它咬人带毒，山民说看见蛇头是三角的就绕道。',
    quote: '「青的不一定是竹子，也可能在看你。」',
  },
  xiaomihou: {
    habitat: '竹林与溪谷',
    text: '小猕猴直立行走，胆子大，常偷货郎摊上的笋。它跑得快，成群时敢凑近生人。',
    quote: '「你追它，它回头；你站住，它反倒跑。」',
  },
  hongdiao: {
    habitat: '溪谷与古迹',
    text: '红貂锈红的身子拖着蓬松尾，最会钻断墙的缝。它皮毛值钱，却难缠得很。',
    quote: '「想拿它的皮，先问它的爪子答不答应。」',
  },
  xiaohongzhu: {
    habitat: '古迹与乱石岗',
    text: '小红猪看着圆滚，冲起来却直撞人。它爱在碎石堆里打滚，背上总沾着赤矿粉。',
    quote: '「别看它矮，一头能把你顶回村里。」',
  },
}

function isMob(type: unknown): type is string {
  return typeof type === 'string' && Object.prototype.hasOwnProperty.call(LORE, type)
}

export function folkloreOf(type: unknown): Folklore | null {
  if (!isMob(type)) return null
  const config = MOBS[type as keyof typeof MOBS]
  return { type, name: config.name, ...LORE[type] }
}

export function allFolklore(): Folklore[] {
  return MOB_TYPES.filter(isMob).map((t) => folkloreOf(t)!)
}

export function folkloreQuote(type: unknown): string {
  return isMob(type) ? LORE[type].quote : ''
}
