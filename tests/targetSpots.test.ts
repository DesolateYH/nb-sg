import { describe, it, expect } from 'vitest'
import {
  BOARD_SPOT, bearingFromVillage, bountySpots, gatherSpots, mobSpawnSpots,
} from '../shared/domain/targetSpots'
import { BOUNTIES } from '../shared/bounty'
import { MOB_SPAWNS } from '../shared/mobs'
import { GATHER_NODES } from '../shared/gather'
import { BOARD } from '../shared/npc'
import { CENTER_X, CENTER_Y, PATROL_RADIUS } from '../shared/constants'
import { nearestSpot, spotsFoot, trackOf, villageFoot } from '../client/ui/targetSpots'

describe('悬赏 → 目标位置', () => {
  it('打怪类指向那种怪的刷新点，而且是**全部**刷新点', () => {
    const s = bountySpots({ id: 'zhuyeqing', killed: 0 })!
    expect(s.kind).toBe('spawn')
    expect(s.targetName).toBe('竹叶青')
    const want = MOB_SPAWNS.filter((m) => m.type === 'zhuyeqing')
    expect(s.spots).toHaveLength(want.length)
    expect(s.spots.length).toBeGreaterThan(1)
    for (const spot of s.spots) {
      expect(want.some((m) => m.x === spot.x && m.y === spot.y)).toBe(true)
    }
  })

  /**
   * **坐标只能来自 MOB_SPAWNS。** 快照里的 MobNet 按视野裁过，视野外那几只
   * 客户端根本没有；拿实时坐标画到图上，玩家会读成「怪现在就在那儿」。
   * 这一条断言的是「圈的位置与怪此刻在哪无关」。
   */
  it('怪的圈就是刷新点本身，半径是巡逻半径', () => {
    for (const spot of mobSpawnSpots('hongdiao')) {
      expect(spot.radius).toBe(PATROL_RADIUS)
      expect(MOB_SPAWNS.some((m) => m.x === spot.x && m.y === spot.y && m.type === 'hongdiao'))
        .toBe(true)
    }
  })

  it('采集类指向出那样东西的采集点', () => {
    const s = bountySpots({ id: 'chitiekuang', killed: 3 })!
    expect(s.kind).toBe('node')
    expect(s.targetName).toBe('赤铁矿')
    const want = GATHER_NODES.filter((n) => n.item === 'chitiekuang')
    expect(s.spots).toHaveLength(want.length)
    for (const spot of s.spots) {
      expect(want.some((n) => n.x === spot.x && n.y === spot.y)).toBe(true)
    }
  })

  /**
   * 够数之后再指着刷新点是错的：玩家已经不需要再打，需要的是知道该回去了。
   * 两类悬赏都要走到这一条。
   */
  it('够数之后一律指向木牌，不管原来是哪一类', () => {
    for (const id of ['zhuyeqing', 'zhusun'] as const) {
      const need = BOUNTIES[id].need
      const s = bountySpots({ id, killed: need })!
      expect(s.kind, id).toBe('board')
      expect(s.spots, id).toEqual([BOARD_SPOT])
      expect(BOARD_SPOT.x).toBe(BOARD.x)
      expect(BOARD_SPOT.y).toBe(BOARD.y)
    }
  })

  it('超额完成（killed 大于 need）同样指木牌', () => {
    expect(bountySpots({ id: 'zhuyeqing', killed: 99 })!.kind).toBe('board')
  })

  it('没接悬赏就没有目标 —— 不该在图上圈任何东西', () => {
    expect(bountySpots(null)).toBeNull()
  })

  it('悬赏表里已经撤了的那一张也没有目标 —— id 来自老存档，是外部输入', () => {
    expect(bountySpots({ id: 'chexiaole' as never, killed: 1 })).toBeNull()
  })

  it('每一张悬赏都指得出至少一处 —— 指不出来的那张玩家只能自己瞎走', () => {
    for (const b of Object.values(BOUNTIES)) {
      const s = bountySpots({ id: b.id, killed: 0 })!
      expect(s, b.title).not.toBeNull()
      expect(s.spots.length, b.title).toBeGreaterThan(0)
    }
  })

  it('采集点的圈用「站多近能收」当半径，木牌用「站多近能交差」', () => {
    expect(gatherSpots('zhusun')[0].radius).toBe(70)
    expect(BOARD_SPOT.radius).toBe(90)
  })

  it('不存在的采集物给空数组，不抛', () => {
    expect(gatherSpots('jinchuangyao')).toEqual([])
  })
})

describe('bearingFromVillage', () => {
  it('四个正方向。世界 y 向下是南（货郎在 CENTER_Y − 125，npc.ts 管它叫正北）', () => {
    expect(bearingFromVillage(CENTER_X, CENTER_Y - 500).dir).toBe('正北')
    expect(bearingFromVillage(CENTER_X, CENTER_Y + 500).dir).toBe('正南')
    expect(bearingFromVillage(CENTER_X + 500, CENTER_Y).dir).toBe('正东')
    expect(bearingFromVillage(CENTER_X - 500, CENTER_Y).dir).toBe('正西')
  })

  it('四个斜方向', () => {
    expect(bearingFromVillage(CENTER_X + 500, CENTER_Y - 500).dir).toBe('东北')
    expect(bearingFromVillage(CENTER_X + 500, CENTER_Y + 500).dir).toBe('东南')
    expect(bearingFromVillage(CENTER_X - 500, CENTER_Y + 500).dir).toBe('西南')
    expect(bearingFromVillage(CENTER_X - 500, CENTER_Y - 500).dir).toBe('西北')
  })

  it('木牌在正西 —— 和 shared/npc.ts 给它选址时写的那句话对得上', () => {
    expect(bearingFromVillage(BOARD.x, BOARD.y).dir).toBe('正西')
  })

  it('距离取整，量的是离中心村多远', () => {
    expect(bearingFromVillage(CENTER_X + 300, CENTER_Y + 400).dist).toBe(500)
    expect(bearingFromVillage(CENTER_X, CENTER_Y).dist).toBe(0)
  })
})

describe('追踪条那一行', () => {
  it('没接悬赏就没有追踪条', () => {
    expect(trackOf(null)).toBeNull()
    expect(trackOf({ id: 'chexiaole' as never, killed: 0 })).toBeNull()
  })

  it('显示名称与进度，两者都从 SelfNet.bounty 现算', () => {
    const t = trackOf({ id: 'zhuyeqing', killed: 3 })!
    expect(t.title).toBe('清竹林')
    expect(t.progress).toBe('竹叶青 3 / 5')
    expect(t.done).toBe(false)
  })

  /** 够数之后再说「查看位置」是误导：他要的不是位置，是知道该回去了 */
  it('够数之后按钮变成「回木牌交差」', () => {
    expect(trackOf({ id: 'zhuyeqing', killed: 4 })!.action).toBe('查看位置')
    const t = trackOf({ id: 'zhuyeqing', killed: 5 })!
    expect(t.action).toBe('回木牌交差')
    expect(t.done).toBe(true)
  })

  it('采集类报的是采集物的名字与份数', () => {
    expect(trackOf({ id: 'zhusun', killed: 2 })!.progress).toBe('竹笋 2 / 8')
  })
})

describe('地图下方那两行说明', () => {
  it('常驻那一行给出三位的名字与方位 —— 图上那三个三角靠它认', () => {
    const s = villageFoot()
    expect(s).toContain('悬赏木牌')
    expect(s).toContain('货郎')
    expect(s).toContain('铁匠')
    expect(s).toContain('正西')
    expect(s).toContain('正北')
    expect(s).toContain('正南')
  })

  /**
   * 这一句是整轮最不能写错的一条：写成「竹叶青在这儿」的话，
   * 玩家跑过去看见空地会当成 bug。
   */
  it('打怪类明说圈出的是刷新点、不是它现在的位置', () => {
    const s = spotsFoot(bountySpots({ id: 'zhuyeqing', killed: 0 })!, CENTER_X, CENTER_Y)
    expect(s.what).toContain('刷新点')
    expect(s.what).toContain('活动区域')
    expect(s.what).toContain('不是它现在的位置')
  })

  it('采集类说的是采集点', () => {
    const s = spotsFoot(bountySpots({ id: 'zhusun', killed: 0 })!, CENTER_X, CENTER_Y)
    expect(s.what).toContain('采集点')
    expect(s.what).not.toContain('刷新点')
  })

  it('够数之后说的是回木牌交差', () => {
    const s = spotsFoot(bountySpots({ id: 'zhusun', killed: 8 })!, CENTER_X, CENTER_Y)
    expect(s.what).toContain('交差')
    expect(s.where).toContain('正西')
  })

  /**
   * 两行都得短：390 宽的竖屏上一行放得下三十来个字，连写成一句的话
   * 右边那一截（正好是方位）会被裁掉 —— 拍图验过。
   */
  it('两行各自不超过三十个字', () => {
    for (const id of ['zhuyeqing', 'zhusun'] as const) {
      const s = spotsFoot(bountySpots({ id, killed: 0 })!, 0, 0)
      expect(s.what.length, s.what).toBeLessThanOrEqual(30)
      expect(s.where.length, s.where).toBeLessThanOrEqual(30)
    }
    expect(villageFoot().length).toBeLessThanOrEqual(30)
  })

  /**
   * 方位挑离玩家最近的那一处，但按中心村报：玩家自己在哪一直在变，
   * 中心村不会动，而「中心村在图正中」是他打开地图第一眼就知道的事。
   */
  it('报的是离玩家最近那一处的方位', () => {
    const spots = bountySpots({ id: 'zhuyeqing', killed: 0 })!
    const west = spotsFoot(spots, 0, CENTER_Y)
    const near = nearestSpot(spots.spots, 0, CENTER_Y)!
    expect(west.where).toContain(bearingFromVillage(near.x, near.y).dir)
    expect(west.where).toContain(String(bearingFromVillage(near.x, near.y).dist))
    // 换一个站位，挑中的那一处也会换
    const east = nearestSpot(spots.spots, 4800, CENTER_Y)!
    expect(east).not.toEqual(near)
  })

  it('一处都没有时不报方位，也不抛', () => {
    const s = spotsFoot({ kind: 'node', targetName: '竹笋', spots: [] }, 0, 0)
    expect(s.what).toBe('圈出的是竹笋的采集点')
    expect(s.where).toBe('')
    expect(nearestSpot([], 0, 0)).toBeNull()
  })
})
