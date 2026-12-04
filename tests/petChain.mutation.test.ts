import { describe, expect, it, vi } from 'vitest'
import { petChainOf } from '../shared/petChain'

// 真实的进化表跑不到「超过四环」「中途门槛为 0」「末端带门槛」这几种形态，
// 这里替换物种表（连同 isPetId 的判定），构造三条专门的链来钉死边界。
const SPECIES = vi.hoisted(() => {
  const sp = (name: string, evolveTo: string | undefined, evolveAt: number) => ({ name, evolveTo, evolveAt })
  return {
    p1: sp('甲一', 'p2', 3), p2: sp('甲二', 'p3', 3), p3: sp('甲三', 'p4', 3),
    p4: sp('甲四', 'p5', 3), p5: sp('甲五', undefined, 0),
    q1: sp('乙一', 'q2', 0), q2: sp('乙二', undefined, 0),
    r1: sp('丙一', undefined, 5),
  }
})
vi.mock('../shared/pet', async (importOriginal) => {
  const mod = await importOriginal<typeof import('../shared/pet')>()
  return {
    ...mod,
    PET_SPECIES: SPECIES,
    isPetId: (v: unknown) => typeof v === 'string' && Object.prototype.hasOwnProperty.call(SPECIES, v),
  }
})

describe('petChain 变异硬化：四环上限、中途门槛 0、末端门槛', () => {
  it('链长以四环为上限，即使后面还有形态', () => {
    const chain = petChainOf('p1')
    expect(chain.map((s) => s.form)).toEqual(['p1', 'p2', 'p3', 'p4'])
  })

  it('进化门槛为 0 的中途形态即为终点，链到此为止', () => {
    expect(petChainOf('q1').map((s) => s.form)).toEqual(['q1'])
  })

  it('没有后继的终点形态门槛记为 0，即便表里它带一个正门槛', () => {
    expect(petChainOf('r1')).toEqual([{ form: 'r1', name: '丙一', evolveAt: 0 }])
  })
})
