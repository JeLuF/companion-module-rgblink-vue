import { OneByteAnswerNibbles, OneNibbleAnswer, OneNibbleAnswerNibbles, valueCommand, valueInquiry } from './value.js'

/**
 * CAM_VideoSystem: `8x 01 06 35 00 pp FF`.  The Vue documents p = 0 – E; the
 * Vue 4K also has 4K formats 0x19 – 0x1E, so the parameter is a whole byte.
 */
export const VideoFormat = valueCommand([0x81, 0x01, 0x06, 0x35, 0x00, 0x00, 0xff], [10, 11])

/** VideoSystemInq: `8x 09 06 23 FF` → `y0 50 pp FF`. */
export const VideoFormatInquiry = valueInquiry([0x81, 0x09, 0x06, 0x23, 0xff], OneNibbleAnswer, OneByteAnswerNibbles)

/** Video formats of the Vue (1080p), in the order of its documentation. */
export const VideoFormats: readonly (readonly [number, string])[] = [
	[0x0, '1080p60'],
	[0x1, '1080p50'],
	[0x2, '1080i60'],
	[0x3, '1080i50'],
	[0x4, '720p60'],
	[0x5, '720p50'],
	[0x6, '1080p30'],
	[0x7, '1080p25'],
	[0x8, '720p30'],
	[0x9, '720p25'],
	[0xa, '1080p59.94'],
	[0xb, '1080i59.94'],
	[0xc, '720p59.94'],
	[0xd, '1080p29.97'],
	[0xe, '720p29.97'],
]

/** Video formats of the Vue 4K, in the order of its documentation. */
export const VideoFormats4K: readonly (readonly [number, string])[] = [
	[0x1c, '4Kp60'],
	[0x1d, '4Kp59.94'],
	[0x1b, '4Kp50'],
	[0x19, '4Kp30'],
	[0x1e, '4Kp29.97'],
	[0x1a, '4Kp25'],
	[0x00, '1080p60'],
	[0x0a, '1080p59.94'],
	[0x01, '1080p50'],
	[0x06, '1080p30'],
	[0x0d, '1080p29.97'],
	[0x07, '1080p25'],
	[0x04, '720p60'],
	[0x0c, '720p59.94'],
	[0x05, '720p50'],
]

/** IR_Receive: `8x 01 06 08 0p FF`, 2 = on, 3 = off. */
export const IRReceive = valueCommand([0x81, 0x01, 0x06, 0x08, 0x00, 0xff], [9])
export const IRReceiveInquiry = valueInquiry([0x81, 0x09, 0x06, 0x08, 0xff], OneNibbleAnswer, OneNibbleAnswerNibbles)

/** TALLY Light: `8x 01 7E 01 0A 00 0p FF`, 0 = off, 1 = red, 3 = green. */
export const Tally = valueCommand([0x81, 0x01, 0x7e, 0x01, 0x0a, 0x00, 0x00, 0xff], [13])
