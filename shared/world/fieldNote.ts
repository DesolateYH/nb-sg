/**
 * 田野笔记 —— 四种怪的观察记录随击杀数分四段推进，从「远远看见」到「闭着眼认得出」。
 *
 * 为什么要做：图鉴点亮是「见过」，击杀数是「打过多少」，但中间那段「越打越懂它」
 * 没有被写出来。田野笔记把击杀数变成观察深度：第一只是外形，第五只是习性，第二十只
 * 是弱点。纯数据，两端按同一击杀数现算同值，不进协议、不进存档。
 *
 * ⚠ 四段门槛与全部笔记是 demo 自创（官方无观察笔记系统）。
 */
export const NOTE_STAGES: readonly { min: number; label: string }[] = [
  { min: 0, label: '初见' },
  { min: 1, label: '交手' },
  { min: 5, label: '熟悉' },
  { min: 20, label: '精通' },
] as const

const NOTES: Record<string, readonly string[]> = {
  zhuyeqing: [
    '竹叶青盘在竹枝上，远看和叶子一个颜色。',
    '咬人带毒，伤口发麻——三角头的蛇绕道走。',
    '它总在竹叶最密处伏着，惊起时先抬前身。',
    '毒性每跳三秒，躲开第一口就能磨死它。',
  ],
  xiaomihou: [
    '小猕猴直立站着，手里常攥着偷来的笋。',
    '胆子大，你追它回头，你站住它反倒跑。',
    '成群时彼此呼应，一只叫，整片林子都动。',
    '近身快但脆，贴脸反而比追着打省事。',
  ],
  hongdiao: [
    '红貂锈红的身子拖着蓬松尾，在断墙缝里钻。',
    '它皮毛值钱，爪子更快——别站着不动。',
    '最爱贴墙走，转角处常杀个回马枪。',
    '把它逼出墙缝就好办，开阔地它跑不快。',
  ],
  xiaohongzhu: [
    '小红猪圆滚滚的，在碎石堆里打滚。',
    '看着憨，冲起来一头能把人顶退。',
    '背上沾着赤矿粉，说明它常在乱石岗那头。',
    '冲锋有起手，侧身让过那一头就好打。',
  ],
}

const isMob = (id: unknown): id is string =>
  typeof id === 'string' && Object.prototype.hasOwnProperty.call(NOTES, id)

export function noteStage(kills: number): number {
  if (!Number.isFinite(kills) || kills < 0 || !Number.isInteger(kills)) return 0
  let stage = 0
  for (let i = 0; i < NOTE_STAGES.length; i++) if (kills >= NOTE_STAGES[i].min) stage = i
  return stage
}

export function fieldNoteOf(mobType: unknown, kills: number): string {
  if (!isMob(mobType)) return ''
  return NOTES[mobType][noteStage(kills)]
}
