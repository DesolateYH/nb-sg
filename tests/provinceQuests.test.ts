import { describe, it, expect } from 'vitest'
import {
  PROVINCE_QUESTS, provinceQuestOf, questsInProvince,
  provincePrerequisitesOf, provinceUnlocked, provinceNextQuests, provinceAllDone,
  provinceQuestProgress, validateProvinceQuests,
  provinceQuestObjectiveText, provinceQuestRewardText, provinceQuestJournal, provinceQuestGuide,
  provinceChainOrder, auditProvinceQuests,
} from '../shared/world/provinceQuests'

describe('provinceQuests 九域任务表', () => {
  it('九域各两步共十八步，id 唯一，中州是唯一无门禁的起点', () => {
    expect(PROVINCE_QUESTS).toHaveLength(18)
    expect(new Set(PROVINCE_QUESTS.map((q) => q.id)).size).toBe(18)
    expect(new Set(PROVINCE_QUESTS.map((q) => q.province)).size).toBe(9)
    expect(PROVINCE_QUESTS.filter((q) => q.gate === null).map((q) => q.id))
      .toEqual(['pq-zhongzhou-1', 'pq-zhongzhou-2'])
    expect(provinceQuestOf('pq-zhongzhou-1')?.title).toBe('中州启程')
  })

  it('按域查任务返回两份，坏 id / 原型链键查不到', () => {
    expect(questsInProvince('r0c1').map((q) => q.id))
      .toEqual(['pq-tianqiong-1', 'pq-tianqiong-2'])
    expect(questsInProvince('nope')).toEqual([])
    expect(provinceQuestOf('toString')).toBeNull()
    expect(provinceQuestOf(null)).toBeNull()
  })

  it(' prerequisites 与解锁判据按链推进，未知 id 恒加锁', () => {
    expect(provincePrerequisitesOf('pq-tianqiong-1')).toEqual(['pq-zhongzhou-2'])
    expect(provinceUnlocked('pq-zhongzhou-1', [])).toBe(true)
    expect(provinceUnlocked('pq-tianqiong-1', [])).toBe(false)
    expect(provinceUnlocked('pq-tianqiong-1', ['pq-zhongzhou-2'])).toBe(true)
    expect(provinceUnlocked('toString', [])).toBe(false)
  })

  it('可接前沿随完成集合推进，全通需要十八步齐全', () => {
    expect(provinceNextQuests([])).toEqual(['pq-zhongzhou-1'])
    expect(provinceNextQuests(['pq-zhongzhou-1'])).toEqual(['pq-zhongzhou-2'])
    expect(provinceNextQuests(['pq-zhongzhou-1', 'pq-zhongzhou-2']))
      .toEqual(['pq-tianqiong-1'])
    expect(provinceAllDone(PROVINCE_QUESTS.map((q) => q.id))).toBe(true)
    expect(provinceAllDone([])).toBe(false)
    expect(provinceAllDone(null as never)).toBe(false)
  })
})

describe('provinceQuestProgress 目标进度守门', () => {
  it('正常计数封顶在 need，complete 只在够数时为真', () => {
    const p = provinceQuestProgress('pq-zhongzhou-2', { zhuyeqing: 3 })
    expect(p).toEqual({ done: 3, need: 5, ratio: 3 / 5, complete: false })
    const done = provinceQuestProgress('pq-zhongzhou-2', { zhuyeqing: 99 })
    expect(done.done).toBe(5)
    expect(done.complete).toBe(true)
    expect(done.ratio).toBe(1)
  })

  it('坏计数（NaN/Infinity/负数/有限大数）按 0，不产出 NaN 进度', () => {
    for (const v of [NaN, Infinity, -Infinity, -5, 1e308, '3' as never]) {
      const p = provinceQuestProgress('pq-zhongzhou-2', { zhuyeqing: v })
      expect(p.done).toBe(0)
      expect(Number.isFinite(p.ratio)).toBe(true)
      expect(p.complete).toBe(false)
    }
  })

  it('未知任务 / 畸形计数容器退化成空进度，不抛错', () => {
    expect(provinceQuestProgress('toString', { zhuyeqing: 3 }))
      .toEqual({ done: 0, need: 0, ratio: 0, complete: false })
    for (const c of [null, undefined, 42, [], 'zhuyeqing']) {
      const p = provinceQuestProgress('pq-zhongzhou-2', c as never)
      expect(p.done).toBe(0)
      expect(p.need).toBe(5)
    }
  })
})

describe('validateProvinceQuests 任务表与既有数据的一致性自检', () => {
  it('当前十八步表通过自检：目标 id、门禁、前置、奖励全部对得上', () => {
    expect(validateProvinceQuests()).toEqual([])
  })

  it('故意写坏的表被逐条点名：重复 id / 坏前置 / 环 / 坏目标 / 门禁不连域', () => {
    const broken = [
      { ...PROVINCE_QUESTS[0] },
      { ...PROVINCE_QUESTS[1], id: PROVINCE_QUESTS[0].id },
      { ...PROVINCE_QUESTS[2], requires: ['pq-tianqiong-2', 'does-not-exist'] },
      {
        ...PROVINCE_QUESTS[3],
        objective: { kind: 'hunt' as const, target: 'no-such-mob', need: 2 },
        gate: 'v-r1-c0',
      },
      { ...PROVINCE_QUESTS[4], requires: ['pq-beimo-1'], gate: 'v-r0-c0' },
      { ...PROVINCE_QUESTS[5], reward: { wuzhu: -1, exp: NaN } },
    ] as typeof PROVINCE_QUESTS[number][]
    const problems = validateProvinceQuests(broken)
    expect(problems.some((p) => p.includes('id 重复'))).toBe(true)
    expect(problems.some((p) => p.includes('前置') && p.includes('不存在'))).toBe(true)
    expect(problems.some((p) => p.includes('目标') && p.includes('查不到'))).toBe(true)
    expect(problems.some((p) => p.includes('门禁'))).toBe(true)
    expect(problems.some((p) => p.includes('奖励非法'))).toBe(true)
    expect(problems.some((p) => p.includes('环'))).toBe(true)
  })
})

describe('provinceQuests 呈现文案', () => {
  it('目标/奖励文案从既有名字表取，未知 id 不泄漏', () => {
    expect(provinceQuestObjectiveText('pq-zhongzhou-2')).toContain('竹叶青')
    expect(provinceQuestObjectiveText('pq-tianqiong-2')).toContain('芦根')
    expect(provinceQuestObjectiveText('pq-tianqiong-1')).toContain('关隘')
    expect(provinceQuestObjectiveText('pq-zhongzhou-1')).toContain('中州')
    expect(provinceQuestObjectiveText('toString')).toBe('')
    expect(provinceQuestRewardText('pq-zhongzhou-2')).toBe('五铢 80 · 经验 70')
  })

  it('任务日志按链序给每一步状态，坏完成集合退化成全加锁', () => {
    const rows = provinceQuestJournal(['pq-zhongzhou-1'])
    expect(rows).toHaveLength(18)
    expect(rows[0].status).toBe('done')
    expect(rows[1].status).toBe('available')
    expect(rows[2].status).toBe('locked')
    expect(rows[0].objective).toContain('中州')
    expect(provinceQuestJournal(null as never).filter((r) => r.status === 'available')).toHaveLength(1)
  })

  it('引导行报下一条与当前进度，全通后给出收尾语', () => {
    expect(provinceQuestGuide([], {})).toContain('中州启程')
    expect(provinceQuestGuide(['pq-zhongzhou-1'], { zhuyeqing: 2 }))
      .toContain('2/5')
    expect(provinceQuestGuide(PROVINCE_QUESTS.map((q) => q.id), {}))
      .toContain('九域')
    expect(provinceQuestGuide([], NaN as never)).not.toMatch(/NaN|undefined/)
  })
})

describe('provinceQuests 链序与审计', () => {
  it('拓扑序从九域起点到终点，前置永远排在自己前面', () => {
    const order = provinceChainOrder()
    expect(order).toHaveLength(18)
    expect(order[0]).toBe('pq-zhongzhou-1')
    expect(order[order.length - 1]).toBe('pq-nanjiang-2')
    for (const q of PROVINCE_QUESTS) {
      for (const req of q.requires) expect(order.indexOf(req)).toBeLessThan(order.indexOf(q.id))
    }
  })

  it('auditProvinceQuests 报告链与表全部自洽且调用确定', () => {
    const a = auditProvinceQuests()
    expect(a.quests).toBe(18)
    expect(a.provinces).toBe(9)
    expect(a.uniqueIds).toBe(18)
    expect(a.chainComplete).toBe(true)
    expect(a.requiresRespected).toBe(true)
    expect(a.gatesValid).toBe(true)
    expect(a.tableClean).toBe(true)
    expect(a.ok).toBe(true)
    expect(auditProvinceQuests()).toEqual(a)
  })
})
