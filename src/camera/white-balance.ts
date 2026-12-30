import { ModuleDefinedCommand } from '../visca/command.js'
import {
	DirectPQNibbles,
	OneByteAnswerNibbles,
	OneNibbleAnswer,
	PQAnswer,
	PQAnswerNibbles,
	valueCommand,
	valueInquiry,
} from './value.js'

/**
 * CAM_WB values for `8x 01 04 35 0p FF`.  Note that on the RGBlink Vue, the
 * values Sony uses for Indoor/Outdoor/ATW select fixed color temperatures.
 */
export const WhiteBalanceModeValue = {
	Auto: 0x0,
	K3000: 0x1,
	K4000: 0x2,
	OnePush: 0x3,
	K5000: 0x4,
	Manual: 0x5,
	K6500: 0x6,
} as const

/**
 * CAM_WB: `8x 01 04 35 pp FF`.  A whole byte, because the Vue 4K's colour
 * temperature codes go up to 0x33.
 */
export const WhiteBalanceMode = valueCommand([0x81, 0x01, 0x04, 0x35, 0x00, 0xff], [8, 9])
export const WhiteBalanceModeInquiry = valueInquiry(
	[0x81, 0x09, 0x04, 0x35, 0xff],
	OneNibbleAnswer,
	OneByteAnswerNibbles,
)

/**
 * CAM_WB colour temperatures of the Vue 4K: `[code, kelvin]`, 2400 K – 7100 K
 * in 100 K steps.  Codes 01, 02, 04 and 06 are the Vue's 3000/4000/5000/6500 K.
 */
export const ColorTemperatures4K: readonly (readonly [number, number])[] = [
	[0x0c, 2400],
	[0x0d, 2500],
	[0x0e, 2600],
	[0x0f, 2700],
	[0x10, 2800],
	[0x11, 2900],
	[0x01, 3000],
	[0x12, 3100],
	[0x13, 3200],
	[0x14, 3300],
	[0x15, 3400],
	[0x07, 3500],
	[0x16, 3600],
	[0x17, 3700],
	[0x18, 3800],
	[0x19, 3900],
	[0x02, 4000],
	[0x1a, 4100],
	[0x1b, 4200],
	[0x1c, 4300],
	[0x1d, 4400],
	[0x08, 4500],
	[0x1e, 4600],
	[0x1f, 4700],
	[0x21, 4800],
	[0x22, 4900],
	[0x04, 5000],
	[0x23, 5100],
	[0x24, 5200],
	[0x25, 5300],
	[0x26, 5400],
	[0x09, 5500],
	[0x27, 5600],
	[0x28, 5700],
	[0x29, 5800],
	[0x2a, 5900],
	[0x0a, 6000],
	[0x2b, 6100],
	[0x2c, 6200],
	[0x2d, 6300],
	[0x2e, 6400],
	[0x06, 6500],
	[0x2f, 6600],
	[0x30, 6700],
	[0x31, 6800],
	[0x32, 6900],
	[0x0b, 7000],
	[0x33, 7100],
]

export const WhiteBalanceOnePushTrigger = new ModuleDefinedCommand([0x81, 0x01, 0x04, 0x10, 0x05, 0xff])

export const RedGainReset = new ModuleDefinedCommand([0x81, 0x01, 0x04, 0x03, 0x00, 0xff])
export const RedGainUp = new ModuleDefinedCommand([0x81, 0x01, 0x04, 0x03, 0x02, 0xff])
export const RedGainDown = new ModuleDefinedCommand([0x81, 0x01, 0x04, 0x03, 0x03, 0xff])
export const RedGainDirect = valueCommand([0x81, 0x01, 0x04, 0x43, 0x00, 0x00, 0x00, 0x00, 0xff], DirectPQNibbles)
export const RedGainInquiry = valueInquiry([0x81, 0x09, 0x04, 0x43, 0xff], PQAnswer, PQAnswerNibbles)

export const BlueGainReset = new ModuleDefinedCommand([0x81, 0x01, 0x04, 0x04, 0x00, 0xff])
export const BlueGainUp = new ModuleDefinedCommand([0x81, 0x01, 0x04, 0x04, 0x02, 0xff])
export const BlueGainDown = new ModuleDefinedCommand([0x81, 0x01, 0x04, 0x04, 0x03, 0xff])
export const BlueGainDirect = valueCommand([0x81, 0x01, 0x04, 0x44, 0x00, 0x00, 0x00, 0x00, 0xff], DirectPQNibbles)
export const BlueGainInquiry = valueInquiry([0x81, 0x09, 0x04, 0x44, 0xff], PQAnswer, PQAnswerNibbles)
