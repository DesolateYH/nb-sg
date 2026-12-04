import { describe, expect, it } from 'vitest'
import { storyFocusSpots } from '../client/ui/storyFocus'
import { emptyStats } from '../shared/stats'

/** 变异硬化：并行两支同时可接时，已达成（待领奖）的一支优先于进行中的另一支。 */
describe('storyFocusSpots 变异硬化', () => {
  it('并行两支中一支待领奖、一支进行中：焦点让位给待领奖，不圈进行中那支', () => {
    // 驱猴（杀 6 只猕猴，已满）与 献笋（采 8 份竹笋，已有 3）是并行的两支前沿
    const claimed = [
      'cun-kou-feng-sheng',
      'zhu-lin-qing-she',
      'xuan-shang-gao-shi',
      'xi-gu-nan-yuan',
    ]
    const achieve = { level: 1, stats: emptyStats(), visited: [] as string[] }
    const channels = {
      kills: { xiaomihou: 6 } as Record<string, number>,
      items: { zhusun: 3 } as Record<string, number>,
      talked: [] as string[],
    }
    expect(storyFocusSpots(claimed, achieve, channels)).toBeNull()
  })
})
