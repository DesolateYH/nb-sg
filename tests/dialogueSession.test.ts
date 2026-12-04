import { describe, it, expect } from 'vitest'
import {
  dialogueDayTickOf, farewellTierOf, openTalk, act, leaveTalk,
} from '../client/ui/dialogueSession'
import { preloadNpcReadout } from '../client/ui/npcReadoutBridge'
import { timeBandOf, GREETINGS, DAY_TICKS } from '../shared/dialogue/dialogueGreeting'
import { TOPICS } from '../shared/dialogue/dialogueTopic'
import { DAY_LENGTH_S, TICK_RATE } from '../shared/constants'

/**
 * NPC 对话会话（纯数据状态机）的回归。
 *
 * 这一层只吃 (npcId, ctx)，产出玩家看得见的文案与可点动作；
 * DOM 与打字机在 DialogueBox 里，不在这个文件里断言。
 */

const period = TICK_RATE * DAY_LENGTH_S
/** 一天里的位置 0..1 → 服务器 tick */
const tickOf = (dayPos: number): number => Math.floor(dayPos * period)

const ctx = (over: Partial<Parameters<typeof openTalk>[1]> = {}) => ({
  level: 10, talks: 0, tick: tickOf(0.2), ...over,
})

describe('对话跟天色对表', () => {
  it('白昼 / 黄昏 / 夜里的开场时段与天色一致', () => {
    expect(timeBandOf(dialogueDayTickOf(tickOf(0.2)))).toBe('day')
    expect(timeBandOf(dialogueDayTickOf(tickOf(0.75)))).toBe('day') // 拂晓按白天算
    expect(timeBandOf(dialogueDayTickOf(tickOf(0.5)))).toBe('dusk')
    expect(timeBandOf(dialogueDayTickOf(tickOf(0.7)))).toBe('night')
    // 黄昏前后各一刻
    expect(timeBandOf(dialogueDayTickOf(tickOf(0.37)))).toBe('day')
    expect(timeBandOf(dialogueDayTickOf(tickOf(0.39)))).toBe('dusk')
    // 坏 tick 退到白天，不抛错
    for (const bad of [NaN, Infinity, -1]) {
      expect(timeBandOf(dialogueDayTickOf(bad))).toBe('day')
    }
  })

  it('一天之内的 tick 映射落在 [0, DAY_TICKS) 内', () => {
    for (const pos of [0, 0.1, 0.4, 0.63, 0.9, 0.999]) {
      const t = dialogueDayTickOf(tickOf(pos))
      expect(Number.isInteger(t)).toBe(true)
      expect(t).toBeGreaterThanOrEqual(0)
      expect(t).toBeLessThan(DAY_TICKS)
    }
  })
})

describe('开一场对话', () => {
  it('未知 NPC 给 null，原型链键也不认', () => {
    for (const bad of ['nope', 'toString', 42, null, undefined]) {
      expect(openTalk(bad as never, ctx())).toBeNull()
    }
  })

  it('白天第一次搭话用时段招呼语，熟络之后改口', () => {
    const first = openTalk('huolang', ctx({ talks: 0 }))!
    expect(first.line).toBe(GREETINGS.huolang.day)
    const familiar = openTalk('huolang', ctx({ talks: 3 }))!
    expect(familiar.line).toContain('又来啦')
  })

  it('隔了一阵回来，第一句换成回访台词', () => {
    const back = openTalk('huolang', ctx({ talks: 0, absenceTicks: 300 }))!
    expect(back.line).toContain('好些天没见')
    // 刚走就回来不抢开场白，仍是正常招呼
    const soon = openTalk('huolang', ctx({ talks: 0, absenceTicks: 30 }))!
    expect(soon.line).toBe(GREETINGS.huolang.day)
  })

  it('每次开对话只把交谈次数加一，不在 act 里悄悄累加', () => {
    expect(openTalk('huolang', ctx({ talks: 6 }))!.talks).toBe(7)
    const s = openTalk('huolang', ctx({ talks: 6 }))!
    expect(act(s, 'topic:goods', ctx({ talks: 6 }))!.talks).toBe(7)
  })

  it('情绪随交谈次数走三档', () => {
    expect(openTalk('huolang', ctx({ talks: 0, tick: tickOf(0.2) }))!.mood).toBe('没好气')
    expect(openTalk('huolang', ctx({ talks: 4, tick: tickOf(0.2) }))!.mood).toBe('平淡')
    expect(openTalk('huolang', ctx({ talks: 12, tick: tickOf(0.2) }))!.mood).toBe('和气')
  })

  it('忌讳提示只在有忌讳的 NPC 上出现', () => {
    expect(openTalk('huolang', ctx())!.hint).toContain('赊账的事别提')
    expect(openTalk('huolang', ctx())!.hint.startsWith('忌讳')).toBe(true)
  })

  it('动作表里三个 NPC 都有告辞，且交易项指向自己的菜单', () => {
    const expectEffect = {
      huolang: 'openShop', tiejiang: 'openCraft', xuanshangpai: 'openBounty',
    } as const
    for (const id of ['huolang', 'tiejiang', 'xuanshangpai'] as const) {
      const s = openTalk(id, ctx())!
      expect(s.actions.some((a) => a.effect === 'close' && a.text.includes('告辞'))).toBe(true)
      expect(s.actions.find((a) => a.kind === 'trade')!.effect).toBe(expectEffect[id])
    }
  })

  it('等级不够的话题仍看得见，但锁着并写明解锁等级', () => {
    const low = openTalk('huolang', ctx({ level: 1 }))!
    const old = low.actions.find((a) => a.id === 'topic:old')!
    expect(old.locked).toBe(true)
    expect(old.reason).toContain('10')
    const high = openTalk('huolang', ctx({ level: 10 }))!
    expect(high.actions.find((a) => a.id === 'topic:old')!.locked).toBe(false)
  })
})

describe('点一个动作', () => {
  const base = () => openTalk('huolang', ctx({ level: 10 }))!

  it('问话题给答复，并记下问过与问过几次', () => {
    const next = act(base(), 'topic:goods', ctx({ level: 10 }))!
    expect(next.line).toBe(TOPICS.huolang[0].reply)
    expect(next.asked).toEqual(['goods'])
    expect(next.times.goods).toBe(1)
  })

  it('同一话题再问一遍：答复不变，另给一行旁白提示', () => {
    const once = act(base(), 'topic:goods', ctx())!
    const twice = act(once, 'topic:goods', ctx())!
    expect(twice.line).toBe(once.line)
    expect(twice.aside).toContain('换个说法')
    const thrice = act(twice, 'topic:goods', ctx())!
    expect(thrice.aside).toContain('说过好几遍')
  })

  it('话题里出现关键词时 NPC 抢着插话，回答后面还会反问', () => {
    // 「你挑了几年货了？」含「货」→ 插话；含「货」→ 追问
    const next = act(base(), 'topic:old', ctx())!
    expect(next.line).toContain('说到货')
    expect(next.line).toContain(TOPICS.huolang[2].reply)
    expect(next.line).toContain('你打算买点什么')
  })

  it('铁匠问矿脉会先接一句「铁」', () => {
    const s = openTalk('tiejiang', ctx())!
    const next = act(s, 'topic:ore', ctx())!
    expect(next.line.startsWith('铁？')).toBe(true)
    expect(next.line).toContain('矿脉')
  })

  it('闲聊一轮之内不重复，聊完给腻烦提示', () => {
    let s = base()
    const chat = s.actions.find((a) => a.kind === 'chat')!
    const lines: string[] = []
    for (let i = 0; i < 3; i++) {
      s = act(s, chat.id, ctx())!
      lines.push(s.line)
    }
    expect(new Set(lines).size).toBe(3)
    expect(s.aside).toBe('')
    const tired = act(s, chat.id, ctx())!
    expect(tired.aside).toContain('说过好几遍')
  })

  it('NPC 偏爱物品会在对话里露出来', () => {
    const s = openTalk('huolang', ctx())!
    expect(s.preference).toContain('偏爱')
    expect(s.preference).toContain('zhusun')
  })

  it('关系阶段会在对话里露出来', () => {
    expect(openTalk('huolang', ctx({ talks: 0 }))!.affinity).toContain('陌生')
    expect(openTalk('huolang', ctx({ talks: 10 }))!.affinity).toContain('熟识')
  })

  it('信任阶段会在对话里露出来', () => {
    const s = openTalk('huolang', ctx())!
    expect(s.trust).toContain('信任')
  })

  it('NPC 小传会在对话里露出来', () => {
    const s = openTalk('huolang', ctx({ talks: 0 }))!
    expect(typeof s.bio).toBe('string')
    expect(s.bio!.length).toBeGreaterThan(0)
  })

  it('NPC 会说出一则江湖八卦', () => {
    const s = openTalk('huolang', ctx())!
    expect(typeof s.gossip).toBe('string')
    expect(s.gossip!.length).toBeGreaterThan(0)
  })

  it('NPC 人脉关系会在对话里露出来', () => {
    const s = openTalk('huolang', ctx())!
    expect(s.relation).toContain('→')
  })

  it('NPC 仇怨关系会在对话里露出来', () => {
    const s = openTalk('huolang', ctx())!
    expect(s.feud).toContain('xuanshangpai')
  })

  it('NPC 礼物组合建议会在对话里露出来', () => {
    const s = openTalk('huolang', ctx())!
    expect(s.gift).toContain('讨喜')
  })

  it('NPC 相识图谱会在对话里露出来', () => {
    const s = openTalk('huolang', ctx())!
    expect(s.acquaintance).toContain('交情最深')
  })

  it('NPC 人情往来会在对话里露出来', () => {
    const s = openTalk('huolang', ctx())!
    expect(s.favor).toContain('人情')
  })

  it('NPC 徽记/口头禅/外貌会在对话里露出来', () => {
    const s = openTalk('huolang', ctx())!
    expect(s.badge!.length).toBeGreaterThan(0)
    expect(s.catchphrase!.length).toBeGreaterThan(0)
    expect(s.appearance!.length).toBeGreaterThan(0)
  })

  it('NPC 方言/声纹/传承/憾事会在对话里露出来', () => {
    const s = openTalk('huolang', ctx())!
    expect(s.dialect!.length).toBeGreaterThan(0)
    expect(s.voice!.length).toBeGreaterThan(0)
    expect(s.legacy!.length).toBeGreaterThan(0)
    expect(s.regret!.length).toBeGreaterThan(0)
  })

  it('NPC 时令问候/姿态/软肋/气场会在对话里露出来', () => {
    const s = openTalk('huolang', ctx())!
    expect(s.seasonGreeting!.length).toBeGreaterThan(0)
    expect(s.posture!.length).toBeGreaterThan(0)
    expect(s.fear!.length).toBeGreaterThan(0)
    expect(s.aura!.length).toBeGreaterThan(0)
  })

  it('NPC 字号/身高/靠山/衣着会在对话里露出来', () => {
    const s = openTalk('huolang', ctx())!
    expect(s.nameStyle!.length).toBeGreaterThan(0)
    expect(s.height!.length).toBeGreaterThan(0)
    expect(s.patron!.length).toBeGreaterThan(0)
    expect(s.clothing!.length).toBeGreaterThan(0)
  })

  it('NPC 态度与暗号会在对话里露出来', () => {
    const s = openTalk('huolang', ctx())!
    expect(s.attitude!.length).toBeGreaterThan(0)
    expect(s.secret!.length).toBeGreaterThan(0)
  })

  it('NPC 朋友圈/信任门槛/羁绊会在对话里露出来', () => {
    const s = openTalk('huolang', ctx({ talks: 50 }))!
    expect(s.friends!.length).toBeGreaterThan(0)
    expect(s.gates!.length).toBeGreaterThan(0)
    expect(s.bond!.length).toBeGreaterThan(0)
  })

  it('NPC 伤疤/居所/爱好/伙伴会在对话里露出来', () => {
    const s = openTalk('huolang', ctx())!
    expect(s.home!.length).toBeGreaterThan(0)
    expect(s.hobby!.length).toBeGreaterThan(0)
    expect(s.pet!.length).toBeGreaterThan(0)
    expect(openTalk('tiejiang', ctx())!.scar!.length).toBeGreaterThan(0)
  })

  it('NPC 嗓音/习惯/画像/招牌动作会在对话里露出来', () => {
    const s = openTalk('huolang', ctx())!
    expect(s.voiceTone!.length).toBeGreaterThan(0)
    expect(s.habit!.length).toBeGreaterThan(0)
    expect(s.portrait!.length).toBeGreaterThan(0)
    expect(s.pose!.length).toBeGreaterThan(0)
  })

  it('NPC 收藏/发型/师承会在对话里露出来', () => {
    const s = openTalk('huolang', ctx())!
    expect(s.collection!.length).toBeGreaterThan(0)
    expect(s.hairStyle!.length).toBeGreaterThan(0)
    expect(s.mentor!.length).toBeGreaterThan(0)
  })

  it('NPC 家眷/坐骑/面相/称号会在对话里露出来', () => {
    const s = openTalk('huolang', ctx())!
    expect(s.family!.length).toBeGreaterThan(0)
    expect(s.mount!.length).toBeGreaterThan(0)
    expect(s.facialHair!.length).toBeGreaterThan(0)
    expect(s.title!.length).toBeGreaterThan(0)
  })

  it('NPC 信条/对头/门下/眼色会在对话里露出来', () => {
    const s = openTalk('huolang', ctx())!
    expect(s.motto!.length).toBeGreaterThan(0)
    expect(s.enemy!.length).toBeGreaterThan(0)
    expect(s.disciple!.length).toBeGreaterThan(0)
    expect(s.eye!.length).toBeGreaterThan(0)
  })

  it('NPC 特质/气味/轮廓会在对话里露出来', () => {
    const s = openTalk('huolang', ctx())!
    expect(s.trait!.length).toBeGreaterThan(0)
    expect(s.scent!.length).toBeGreaterThan(0)
    expect(s.silhouette!.length).toBeGreaterThan(0)
  })

  it('NPC 纹身/胎记会在对话里露出来', () => {
    expect(openTalk('tiejiang', ctx())!.tattoo!.length).toBeGreaterThan(0)
    expect(openTalk('tiejiang', ctx())!.birthmark!.length).toBeGreaterThan(0)
  })

  it('NPC 举荐与心情缘由会在对话里露出来', () => {
    const s = openTalk('huolang', ctx())!
    expect(s.recommend!.length).toBeGreaterThan(0)
    expect(typeof s.moodReason).toBe('string')
  })

  it('NPC 梦想/口碑/重逢会在对话里露出来', () => {
    const s = openTalk('huolang', ctx())!
    expect(s.dream!.length).toBeGreaterThan(0)
    expect(s.remark!.length).toBeGreaterThan(0)
    expect(s.reunion!.length).toBeGreaterThan(0)
  })

  it('NPC 年龄与旧事会在对话里露出来', () => {
    const s = openTalk('huolang', ctx({ talks: 50 }))!
    expect(s.age!.length).toBeGreaterThan(0)
    expect(s.secretPast!.length).toBeGreaterThan(0)
  })

  it('NPC 八卦摘要/传闻概览/兆头/常去处会在对话里露出来', () => {
    const s = openTalk('huolang', ctx())!
    expect(s.gossipDigest!.length).toBeGreaterThan(0)
    expect(s.rumorSummary!.length).toBeGreaterThan(0)
    expect(s.omen!.length).toBeGreaterThan(0)
    expect(s.habitualPlace!.length).toBeGreaterThan(0)
  })

  it('NPC 行程/在地提示/藏身处/传闻账会在对话里露出来', () => {
    const s = openTalk('huolang', ctx())!
    expect(s.travelPlan!.length).toBeGreaterThan(0)
    expect(s.presenceHint!.length).toBeGreaterThan(0)
    expect(s.hideout!.length).toBeGreaterThan(0)
    expect(s.rumorLedger!.length).toBeGreaterThan(0)
  })

  it('NPC 藏话/跑腿/旅伴/所在驿站会在对话里露出来', () => {
    const s = openTalk('huolang', ctx())!
    expect(s.secretHold!.length).toBeGreaterThan(0)
    expect(s.errand!.length).toBeGreaterThan(0)
    expect(s.companion!.length).toBeGreaterThan(0)
    expect(s.atStation!.length).toBeGreaterThan(0)
  })

  it('锁着的话题点了不动，未知动作原样返回', () => {
    const low = openTalk('huolang', ctx({ level: 1 }))!
    expect(act(low, 'topic:old', ctx({ level: 1 }))).toBe(low)
    const s = base()
    expect(act(s, 'nope', ctx())).toBe(s)
    expect(act(s, 'topic:toString', ctx())).toBe(s)
    expect(act(s, null as never, ctx())).toBe(s)
  })

  it('坏 state 不抛错', () => {
    expect(act(null as never, 'topic:goods', ctx())).toBeNull()
  })
})

describe('收尾', () => {
  it('告辞按交谈次数分冷热，带上动作与收尾话', () => {
    const cold = leaveTalk(openTalk('huolang', ctx({ talks: 0 }))!)!
    expect(cold.phase).toBe('leaving')
    expect(cold.line).toContain('慢走，看中了再来')
    expect(cold.gesture).toContain('摆了摆手')
    const trusted = leaveTalk(openTalk('huolang', ctx({ talks: 10 }))!)!
    expect(trusted.line).toContain('路上小心')
    expect(trusted.gesture).toContain('拱手')
    expect(trusted.finish).toContain('好货先给你留着')
  })

  it('告别档位函数与两处门槛一致', () => {
    expect(farewellTierOf(0)).toBe('cold')
    expect(farewellTierOf(4)).toBe('cold')
    expect(farewellTierOf(5)).toBe('warm')
    expect(farewellTierOf(9)).toBe('warm')
    expect(farewellTierOf(10)).toBe('trusted')
    expect(farewellTierOf(NaN)).toBe('cold')
    expect(farewellTierOf(-3)).toBe('cold')
  })

  it('NPC 江湖读数会在对话里露出来', async () => {
    await preloadNpcReadout()
    const s = openTalk('huolang', ctx())!
    expect(s.readout!.length).toBeGreaterThan(0)
  }, 30000)
})

describe('纯函数', () => {
  it('act / leaveTalk 不改入参', () => {
    const s = openTalk('huolang', ctx())!
    const snapshot = JSON.stringify(s)
    act(s, 'topic:goods', ctx())
    act(s, 'topic:goods', ctx())
    leaveTalk(s)
    expect(JSON.stringify(s)).toBe(snapshot)
  })

  it('动作列表每次都返回副本，外部改不动下一份', () => {
    const a = openTalk('huolang', ctx())!
    a.actions[0].text = '污染'
    const b = openTalk('huolang', ctx())!
    expect(b.actions[0].text).not.toBe('污染')
  })
})
