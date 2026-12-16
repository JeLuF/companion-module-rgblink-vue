import { OneNibbleAnswer, OneNibbleAnswerNibbles, valueCommand, valueInquiry } from './value.js'

/** CAM_VideoSystem: `8x 01 06 35 00 0p FF`, p = 0 – E. */
export const VideoFormat = valueCommand([0x81, 0x01, 0x06, 0x35, 0x00, 0x00, 0xff], [11])

/** VideoSystemInq: `8x 09 06 23 FF` → `y0 50 0p FF`. */
export const VideoFormatInquiry = valueInquiry([0x81, 0x09, 0x06, 0x23, 0xff], OneNibbleAnswer, OneNibbleAnswerNibbles)

/** Video formats in the order of the RGBlink Vue documentation. */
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

/** IR_Receive: `8x 01 06 08 0p FF`, 2 = on, 3 = off. */
export const IRReceive = valueCommand([0x81, 0x01, 0x06, 0x08, 0x00, 0xff], [9])
export const IRReceiveInquiry = valueInquiry([0x81, 0x09, 0x06, 0x08, 0xff], OneNibbleAnswer, OneNibbleAnswerNibbles)

/** TALLY Light: `8x 01 7E 01 0A 00 0p FF`, 0 = off, 1 = red, 3 = green. */
export const Tally = valueCommand([0x81, 0x01, 0x7e, 0x01, 0x0a, 0x00, 0x00, 0xff], [13])
