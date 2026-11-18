import { describe, it, expect, beforeEach } from 'vitest'
import {
  GUIDE_ORDER, GUIDE_TOTAL, guideStepNo, isGuideStepId, nextGuideStep,
  veteranCharacter, withGuideDone,
} from '../shared/domain/guide'
import {
  DEFAULT_GUIDE_PREFS, GUIDE_KEY_PREFIX, Guide, guideKeyOf, guideText,
  loadGuidePrefs, parseGuidePrefs, saveGuidePrefs, serializeGuidePrefs,
} from '../client/ui/guide'

/**
 * node 环境里没有 localStorage（vitest.config.ts 的 environment 是 node）。
 * 引导记录的全部意义就是「存下来、下次别再教一遍」，所以这里给一个最小的
 * 内存实现 —— 不给的话只能测纯解析，而「换角色是不是分开记」测不到。
 */
function fakeStorage(): Storage {
  const m = new Map<string, string>()
  return {
    getItem: (k: string) => m.get(k) ?? null,
    setItem: (k: string, v: string) => void m.set(k, v),
    removeItem: (k: string) => void m.delete(k),
    clear: () => m.clear(),
    key: (i: number) => [...m.keys()][i] ?? null,
    get length() { return m.size },
  } as Storage
}

beforeEach(() => {
  ;(globalThis as { localStorage: Storage }).localStorage = fakeStorage()
})

describe('引导步骤的顺序', () => {
  it('六条，先动起来再打，最后教探索：全屏地图与未踏勘的驿站', () => {
    expect([...GUIDE_ORDER]).toEqual(['move', 'attack', 'bag', 'bounty', 'claim', 'map'])
    expect(GUIDE_TOTAL).toBe(6)
  })

  it('最后一条引导教全屏地图，键盘与触屏各说一次怎么开', () => {
    expect(isGuideStepId('map')).toBe(true)
    expect(guideStepNo('map')).toBe(6)
    expect(guideText('map', false)).toContain('地图')
    expect(guideText('map', true)).toContain('图')
    expect(guideText('map', true)).not.toContain('按 ')
    expect(nextGuideStep({
      done: ['move', 'attack', 'bag', 'bounty', 'claim'], skipped: false,
    })).toBe('map')
  })

  it('一条都没做过时给第一条', () => {
    expect(nextGuideStep({ done: [], skipped: false })).toBe('move')
    expect(guideStepNo('move')).toBe(1)
    expect(guideStepNo('claim')).toBe(5)
  })

  it('按顺序取第一条没做过的', () => {
    expect(nextGuideStep({ done: ['move'], skipped: false })).toBe('attack')
    expect(nextGuideStep({ done: ['move', 'attack', 'bag'], skipped: false })).toBe('bounty')
  })

  /**
   * 玩家完全可能先打怪再走路（右键点怪会自己走过去）。按顺序取的话这一条会
   * 自动跳过去，不会出现「教他做一件他刚做完的事」。
   */
  it('乱序做过的也算做过，提示直接跳到下一条没做的', () => {
    expect(nextGuideStep({ done: ['attack'], skipped: false })).toBe('move')
    expect(nextGuideStep({ done: ['attack', 'move'], skipped: false })).toBe('bag')
  })

  it('五条全做过就不再显示', () => {
    expect(nextGuideStep({ done: [...GUIDE_ORDER], skipped: false })).toBeNull()
  })

  it('跳过之后一条都不显示，哪怕一条都没做过', () => {
    expect(nextGuideStep({ done: [], skipped: true })).toBeNull()
  })

  it('done 里的陌生字符串一律不算 —— 它来自 localStorage，是用户能直接改的', () => {
    expect(nextGuideStep({ done: ['__proto__', 'fly'], skipped: false })).toBe('move')
    expect(isGuideStepId('move')).toBe(true)
    expect(isGuideStepId('fly')).toBe(false)
    expect(isGuideStepId(3)).toBe(false)
  })

  it('记同一条两次不会重复进去', () => {
    expect(withGuideDone(['move'], 'move')).toEqual(['move'])
    expect(withGuideDone(['move'], 'attack')).toEqual(['move', 'attack'])
  })

  it('done 不是数组时按没做过处理 —— 纯函数被直接调用也不该抛或把字符串拆成字符', () => {
    for (const done of ['move', null, 7, {}]) {
      expect(nextGuideStep({ done: done as never, skipped: false }), String(done)).toBe('move')
      expect(withGuideDone(done as never, 'move'), String(done)).toEqual(['move'])
    }
  })
})

describe('老角色判定', () => {
  it('三项全是初值才算新角色', () => {
    expect(veteranCharacter({ level: 1, kills: 0, bounties: 0 })).toBe(false)
  })

  it('等级、击杀、交差数任一项动过就算已经在玩了', () => {
    expect(veteranCharacter({ level: 2, kills: 0, bounties: 0 })).toBe(true)
    expect(veteranCharacter({ level: 1, kills: 1, bounties: 0 })).toBe(true)
    expect(veteranCharacter({ level: 1, kills: 0, bounties: 1 })).toBe(true)
  })
})

describe('parseGuidePrefs', () => {
  it('没存过就用默认值', () => {
    expect(parseGuidePrefs(null)).toEqual(DEFAULT_GUIDE_PREFS)
  })

  it('存坏了也用默认值 —— 一段坏 JSON 不该让游戏白屏', () => {
    for (const raw of ['{ 这不是 json', 'null', '[1,2,3]', '"字符串"', '7']) {
      expect(parseGuidePrefs(raw), raw).toEqual(DEFAULT_GUIDE_PREFS)
    }
  })

  /** 加一条步骤、或者把 skipped 写进来之前存的记录，都不该让老玩家的记录作废 */
  it('缺字段的按默认值补', () => {
    expect(parseGuidePrefs('{"done":["move"]}')).toEqual({ done: ['move'], skipped: false })
    expect(parseGuidePrefs('{"skipped":true}')).toEqual({ done: [], skipped: true })
    expect(parseGuidePrefs('{}')).toEqual(DEFAULT_GUIDE_PREFS)
  })

  it('done 不是数组时当没存过', () => {
    expect(parseGuidePrefs('{"done":"move"}').done).toEqual([])
    expect(parseGuidePrefs('{"done":{"0":"move"}}').done).toEqual([])
  })

  it('done 里表外的项逐个丢掉 —— 留着会永远占着「做过了」那个位置', () => {
    expect(parseGuidePrefs('{"done":["move","fly",3,null,"claim"]}').done)
      .toEqual(['move', 'claim'])
  })

  it('skipped 只认真正的布尔。"false" 这个字符串是真值，照收的话引导永不出现', () => {
    expect(parseGuidePrefs('{"skipped":"false"}').skipped).toBe(false)
    expect(parseGuidePrefs('{"skipped":1}').skipped).toBe(false)
  })

  it('多余的字段直接丢掉', () => {
    expect(parseGuidePrefs('{"done":[],"skipped":false,"cheat":true}'))
      .not.toHaveProperty('cheat')
  })

  it('存了再读回来一样', () => {
    const p = { done: ['move', 'bag'] as never, skipped: true }
    expect(parseGuidePrefs(serializeGuidePrefs(p))).toEqual(p)
  })
})

describe('按角色分开记', () => {
  it('不同凭据算出不同的键，同一个凭据永远同一个键', () => {
    expect(guideKeyOf('tok-a')).toBe(guideKeyOf('tok-a'))
    expect(guideKeyOf('tok-a')).not.toBe(guideKeyOf('tok-b'))
    expect(guideKeyOf('tok-a').startsWith(GUIDE_KEY_PREFIX)).toBe(true)
  })

  /** 凭据是登录 token，多一处落盘就多一处泄露面。键名里只该有它的摘要 */
  it('键名里不含凭据原文', () => {
    expect(guideKeyOf('super-secret-token')).not.toContain('super-secret-token')
  })

  it('两个角色的记录互不影响', () => {
    saveGuidePrefs('tok-a', { done: ['move'], skipped: false })
    expect(loadGuidePrefs('tok-a').done).toEqual(['move'])
    expect(loadGuidePrefs('tok-b')).toEqual(DEFAULT_GUIDE_PREFS)
  })
})

describe('五条的文案', () => {
  it('每条都有话说，键盘与触屏各一份', () => {
    for (const id of GUIDE_ORDER) {
      expect(guideText(id, false).length, id).toBeGreaterThan(0)
      expect(guideText(id, true).length, id).toBeGreaterThan(0)
    }
  })

  /** 手机上没有右键、没有 F2，照搬键盘那份等于在教一套按不出来的操作 */
  it('前三条两份说法不一样 —— 触屏没有右键也没有 F2', () => {
    for (const id of ['move', 'attack', 'bag'] as const) {
      expect(guideText(id, true), id).not.toBe(guideText(id, false))
    }
    expect(guideText('bag', false)).toContain('F2')
    expect(guideText('bag', true)).not.toContain('F2')
    expect(guideText('move', false)).toContain('右键')
    expect(guideText('move', true)).toContain('摇杆')
  })

  it('接悬赏那条说清木牌在哪 —— 不说的话玩家得自己在中心村绕一圈', () => {
    expect(guideText('bounty', false)).toContain('正西')
    expect(guideText('bounty', false)).toContain('悬赏木牌')
  })

  it('接/交悬赏的触屏文案要说「用」按钮 —— 手机上它是交互的唯一入口', () => {
    // 手机上没有 E 键：采集、打造、发车、接悬赏、买卖全走任务栏那颗「用」。
    // 照搬键盘那份只说「到木牌接一张」，玩家走到跟前不知道点哪里。
    for (const id of ['bounty', 'claim'] as const) {
      expect(guideText(id, true), id).toContain('用')
      expect(guideText(id, true), id).not.toBe(guideText(id, false))
    }
  })
})

describe('Guide', () => {
  it('新角色进场就看到第一条', () => {
    const g = new Guide()
    g.bind('tok-new')
    g.seed({ level: 1, kills: 0, bounties: 0 })
    expect(g.step).toBe('move')
    expect(g.hint(false)).toBe(`引导 1/6 · ${guideText('move', false)}`)
    // 三个字以内 —— 菜单里那一列只有 3.5em 宽，长了会折成两行
    expect(g.statusText).toBe('1/6')
    expect(g.statusText.length).toBeLessThanOrEqual(3)
  })

  it('记下动作就往后推，并且落盘', () => {
    const g = new Guide()
    g.bind('tok-new')
    g.record('move')
    expect(g.step).toBe('attack')
    expect(loadGuidePrefs('tok-new').done).toEqual(['move'])
  })

  it('跳过之后不再显示，但记录留着', () => {
    const g = new Guide()
    g.bind('tok-new')
    g.record('move')
    g.skip()
    expect(g.hint(false)).toBeNull()
    expect(g.statusText).toBe('已跳过')
    expect(loadGuidePrefs('tok-new')).toEqual({ done: ['move'], skipped: true })
  })

  /** 重看必须连做过的记录一起清，否则「重看」只剩最后一条 */
  it('重看从第一条开始', () => {
    const g = new Guide()
    g.bind('tok-new')
    g.record('move')
    g.record('attack')
    g.skip()
    g.restart()
    expect(g.step).toBe('move')
    expect(loadGuidePrefs('tok-new')).toEqual({ done: [], skipped: false })
  })

  /**
   * 换浏览器、清过缓存、或者在第二台设备上登录都会读成「一条都没做过」——
   * 一个 8 级、交过三张悬赏的角色被教「右键点地走两步」是明显不对的。
   */
  it('老角色第一次在本机进场时整条收起来', () => {
    const g = new Guide()
    g.bind('tok-old')
    g.seed({ level: 8, kills: 40, bounties: 3 })
    expect(g.hint(false)).toBeNull()
    expect(g.statusText).toBe('已跳过')
    // 落了盘：下次进场不用再判一次
    expect(loadGuidePrefs('tok-old').skipped).toBe(true)
  })

  it('老角色也能从设置页重看，重看之后不会再被判成老角色收起来', () => {
    const g = new Guide()
    g.bind('tok-old')
    g.seed({ level: 8, kills: 40, bounties: 3 })
    g.restart()
    // seed 装上角色后只生效一次，所以后面的快照不会把它又收起来
    g.seed({ level: 8, kills: 40, bounties: 3 })
    expect(g.step).toBe('move')
  })

  /** 本机已经有记录的角色不该被重新判定：他可能是走到第三条时退出去的 */
  it('本机存过记录的角色不再做老角色判定', () => {
    saveGuidePrefs('tok-back', { done: ['move', 'attack'], skipped: false })
    const g = new Guide()
    g.bind('tok-back')
    g.seed({ level: 9, kills: 99, bounties: 9 })
    expect(g.step).toBe('bag')
  })

  it('同凭据重连保留已记录的进度', () => {
    const g = new Guide()
    g.bind('tok-x')
    g.record('move')
    g.bind('tok-x')
    expect(g.step).toBe('attack')
  })

  it.each(['读取失败', '写入失败'] as const)('同凭据重连在存储%s时保留当前会话进度', (failure) => {
    const g = new Guide()
    g.bind('tok-new')
    g.seed({ level: 1, kills: 0, bounties: 0 })
    if (failure === '读取失败') {
      localStorage.getItem = () => { throw new Error('storage unavailable') }
    } else {
      localStorage.setItem = () => { throw new Error('storage quota exceeded') }
    }
    g.record('move')
    g.record('attack')

    g.bind('tok-new')
    // 重连第一帧的战绩已经增长，不该重新把本会话的新角色判成老角色。
    g.seed({ level: 2, kills: 1, bounties: 0 })
    expect(g.step).toBe('bag')
    expect(g.skipped).toBe(false)
  })

  it.each(['读取失败', '写入失败'] as const)('同凭据重连在存储%s时保留老角色的手动重看', (failure) => {
    const g = new Guide()
    g.bind('tok-old')
    g.seed({ level: 8, kills: 40, bounties: 3 })
    if (failure === '读取失败') {
      localStorage.getItem = () => { throw new Error('storage unavailable') }
    } else {
      localStorage.setItem = () => { throw new Error('storage quota exceeded') }
    }
    g.restart()
    g.record('move')

    g.bind('tok-old')
    g.seed({ level: 8, kills: 40, bounties: 3 })
    expect(g.step).toBe('attack')
    expect(g.skipped).toBe(false)
  })

  it('切换角色仍加载各自记录，并重新进行首次老角色判定', () => {
    const g = new Guide()
    g.bind('tok-a')
    g.seed({ level: 1, kills: 0, bounties: 0 })
    g.record('move')

    g.bind('tok-b')
    g.seed({ level: 8, kills: 40, bounties: 3 })
    expect(g.skipped).toBe(true)

    g.bind('tok-a')
    g.seed({ level: 2, kills: 1, bounties: 0 })
    expect(g.step).toBe('attack')
    expect(g.skipped).toBe(false)
    expect(loadGuidePrefs('tok-b').skipped).toBe(true)
  })

  it('还没装上角色时不落盘 —— 空凭据会把所有人的记录写到同一个键上', () => {
    const g = new Guide()
    g.bind('')
    g.record('move')
    expect(loadGuidePrefs('')).toEqual(DEFAULT_GUIDE_PREFS)
  })
})
