/**
 * 区域回响 —— 同一个动作在四带得到四句不同的文字回响。
 *
 * 为什么要做：四带现有区分靠颜色与 danger 星级，都是「看」的。回响层给脚步、出手、
 * 采集、施法、歇息五种动作各配一句带子独有的旁白，让「走进这一带」从换色变成
 * 换一种声音。纯文字、不进协议：由调用方按当前坐标的带查表，两端各自现算同值。
 *
 * ⚠ 全部回响文案是 demo 自创（官方无区域环境文案）。
 */
export type EchoAction = 'step' | 'attack' | 'gather' | 'cast' | 'rest'

export const ECHO_ACTIONS: readonly EchoAction[] = ['step', 'attack', 'gather', 'cast', 'rest']

const ECHOES: Record<string, Record<EchoAction, string>> = {
  bamboo: {
    step: '竹叶在脚下碎响，惊起几只山雀。',
    attack: '刀锋劈开竹枝，断口渗出青汁。',
    gather: '指尖一挑，竹根旁的嫩笋应声而断。',
    cast: '气机搅动竹海，整片叶子朝一个方向倒。',
    rest: '背靠竹竿坐下，凉意从背后渗进来。',
  },
  creek: {
    step: '踩进浅滩，水花没过鞋面。',
    attack: '水珠随出手溅起，落回溪面无声。',
    gather: '芦根从湿泥里拔出，带出一股水腥。',
    cast: '法术映在溪面上，水纹一圈圈散开。',
    rest: '坐在滩石上，水声盖住了所有脚步。',
  },
  ruins: {
    step: '碎石在断墙间滚动，回声比脚步久。',
    attack: '击中石壁，碎屑簌簌落下。',
    gather: '残玉从石板缝里抠出，还带着土。',
    cast: '光掠过汉阙，阙楼的檐角投下长影。',
    rest: '靠在断碑旁，苔痕的凉意透过衣背。',
  },
  scree: {
    step: '靴底碾过碎石，声响在谷壁间往返。',
    attack: '火星溅在巨石上，留下浅浅一道痕。',
    gather: '赤铁矿从岩层里撬下，断口泛着暗红。',
    cast: '气浪掀动浮石，几粒小石子滚下坡。',
    rest: '寻一块背风的石头坐下，四下只剩风声。',
  },
}

const isPlain = (v: unknown): v is string =>
  typeof v === 'string' && Object.prototype.hasOwnProperty.call(ECHOES, v)

export function echoLine(terrain: unknown, action: unknown): string {
  if (!isPlain(terrain) || typeof action !== 'string') return ''
  const row = ECHOES[terrain]
  if (!Object.prototype.hasOwnProperty.call(row, action)) return ''
  return row[action as EchoAction]
}

export function echoesFor(terrain: unknown): Record<EchoAction, string> {
  if (!isPlain(terrain)) return {} as Record<EchoAction, string>
  return { ...ECHOES[terrain] }
}
