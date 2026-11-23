export interface ShotOpts {
  at: string | null; aim: string | null; moveto: string | null
  drag: string | null; tap: string | null; click: string | null
  bountyKilled: number; daytime: number | null; slot: number
  wait: number; zoom: number; bots: number; notices: number
  freeze: string | null; eliteWindup: string | null
  cls: string; hud: string; via: string; weather: string | null; face: string | null
  viewport: string | null
}
export function validateShotOpts(o: ShotOpts): string | null
