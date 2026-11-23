export interface Coord { x: number; y: number }
export interface Drag { x0: number; y0: number; x1: number; y1: number }

export function parseCoord(value: string, flag: string, hint?: string): Coord
export function parseCoordList(value: string, flag: string, hint?: string): Coord[]
export function parseDrag(value: string): Drag
export function parseViewport(value: string, flag?: string): { w: number; h: number }
