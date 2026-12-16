import { ModuleDefinedCommand } from '../visca/command.js'
import {
	DirectPQNibbles,
	OneNibbleAnswer,
	OneNibbleAnswerNibbles,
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

export const WhiteBalanceMode = valueCommand([0x81, 0x01, 0x04, 0x35, 0x00, 0xff], [9])
export const WhiteBalanceModeInquiry = valueInquiry(
	[0x81, 0x09, 0x04, 0x35, 0xff],
	OneNibbleAnswer,
	OneNibbleAnswerNibbles,
)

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
