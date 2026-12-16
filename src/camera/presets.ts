import { valueCommand } from './value.js'

/** The RGBlink Vue accepts preset (memory) numbers 0 – 254. */
export const PresetMin = 0
export const PresetMax = 254

/** Determine whether a number is a valid preset number. */
export function isValidPreset(n: number): boolean {
	return Number.isInteger(n) && PresetMin <= n && n <= PresetMax
}

/** CAM_Memory Reset (clear): `8x 01 04 3F 00 pq FF`. */
export const PresetClear = valueCommand([0x81, 0x01, 0x04, 0x3f, 0x00, 0x00, 0xff], [10, 11])

/** CAM_Memory Set: `8x 01 04 3F 01 pq FF`. */
export const PresetSave = valueCommand([0x81, 0x01, 0x04, 0x3f, 0x01, 0x00, 0xff], [10, 11])

/** CAM_Memory Recall: `8x 01 04 3F 02 pq FF`. */
export const PresetRecall = valueCommand([0x81, 0x01, 0x04, 0x3f, 0x02, 0x00, 0xff], [10, 11])
