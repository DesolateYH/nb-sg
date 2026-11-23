/**
 * 节庆传说 —— 三种限时活动「为什么会定期出现」的来历与当地仪式。
 *
 * 为什么要做：`festival.ts` 让活动改收益（双倍经验、悬赏加急、山货丰收），但玩家
 * 只看到横幅和数字。传说层给每种活动一个说法——修业良机是书院旧俗、悬赏加急是
 * 木牌换告示那天的余风、山货丰收是山民赶集。纯文案，按活动 id 现取，不进协议。
 *
 * ⚠ 全部来历与仪式是 demo 自创（官方无限时活动系统）。
 */
import { FESTIVAL_IDS, type FestivalId } from '../festival'

export const FESTIVAL_STORY_IDS: readonly FestivalId[] = FESTIVAL_IDS

export interface FestivalStory {
  id: FestivalId
  name: string
  origin: string
  rite: string
}

const STORIES: Record<FestivalId, FestivalStory> = {
  doubleExp: {
    id: 'doubleExp', name: '修业良机',
    origin: '相传谷里有过一座书院，先生定下每旬一日专心修业，后来书院没了，日子却留了下来。',
    rite: '这几天练功长得快，老人们说，是书院的先生还在看着。',
  },
  bountyBonus: {
    id: 'bountyBonus', name: '悬赏加急',
    origin: '告示板每旬换一次告示，换板那天挂出的活儿又多又急，赏钱也高。',
    rite: '木牌贴满的那几天接活最划算——赶巧的人都说赚到了。',
  },
  gatherBounty: {
    id: 'gatherBounty', name: '山货丰收',
    origin: '山民按节气赶集，集前几日竹笋芦根正当最盛，采起来一茬接一茬。',
    rite: '这几天出门顺手收一把，回来的收获总能比平时多一倍。',
  },
}

export function festivalStory(id: unknown): FestivalStory | null {
  if (typeof id !== 'string' || !Object.prototype.hasOwnProperty.call(STORIES, id)) return null
  return { ...STORIES[id as FestivalId] }
}

export function allFestivalStories(): FestivalStory[] {
  return FESTIVAL_IDS.map((id) => ({ ...STORIES[id] }))
}
