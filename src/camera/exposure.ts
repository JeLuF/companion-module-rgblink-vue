import type { Expect, IsNever } from 'type-testing'
import { ModuleDefinedCommand } from '../visca/command.js'
import { ModuleDefinedInquiry } from '../visca/inquiry.js'
import {
	DirectPQNibbles,
	LastNibbleAnswer,
	LastNibbleAnswerNibbles,
	OneNibbleAnswer,
	OneNibbleAnswerNibbles,
	PQAnswer,
	PQAnswerNibbles,
	valueCommand,
	valueInquiry,
} from './value.js'

export type ExposureMode = 'full-auto' | 'manual' | 'shutter-priority' | 'iris-priority' | 'bright-mode-manual'

export const ExposureModeInquiry = new ModuleDefinedInquiry([0x81, 0x09, 0x04, 0x39, 0xff], {
	bytes: [0x90, 0x50, 0x00, 0xff],
	params: {
		mode: {
			nibbles: [5],
			convert: (param: number): ExposureMode => {
				switch (param) {
					case 0x0:
						return 'full-auto'
					case 0x3:
						return 'manual'
					case 0xa:
						return 'shutter-priority'
					case 0xb:
						return 'iris-priority'
					case 0xd:
						return 'bright-mode-manual'
					default:
						return 'full-auto'
				}
			},
		},
	},
})

/**
 * CAM_AEInq as a raw value: `8x 09 04 39 FF` → `y0 50 0p FF`, p = 0 full
 * auto, 3 manual, A shutter priority, B iris priority, D bright.  Used by the
 * exposure mode feedback.
 */
export const ExposureModeValueInquiry = valueInquiry(
	[0x81, 0x09, 0x04, 0x39, 0xff],
	OneNibbleAnswer,
	OneNibbleAnswerNibbles,
)

export const ExposureMode = new ModuleDefinedCommand([0x81, 0x01, 0x04, 0x39, 0x00, 0xff], {
	mode: {
		nibbles: [9],
		convert: (mode: ExposureMode): number => {
			switch (mode) {
				case 'full-auto':
					return 0x0
				case 'manual':
					return 0x3
				case 'shutter-priority':
					return 0xa
				case 'iris-priority':
					return 0xb
				case 'bright-mode-manual':
					return 0xd
				default: {
					type assert_ModeIsNever = Expect<IsNever<typeof mode>>
					return 0x0
				}
			}
		},
	},
})

/** Reset/Up/Down commands of the form `8x 01 04 XX 0p FF`, p = 0/2/3. */
function resetUpDown(xx: number) {
	return {
		reset: new ModuleDefinedCommand([0x81, 0x01, 0x04, xx, 0x00, 0xff]),
		up: new ModuleDefinedCommand([0x81, 0x01, 0x04, xx, 0x02, 0xff]),
		down: new ModuleDefinedCommand([0x81, 0x01, 0x04, xx, 0x03, 0xff]),
	}
}

/** A "direct" command `8x 01 04 XX 00 00 0p 0q FF` and inquiry `8x 09 04 XX FF`. */
function directPQ(xx: number) {
	return {
		direct: valueCommand([0x81, 0x01, 0x04, xx, 0x00, 0x00, 0x00, 0x00, 0xff], DirectPQNibbles),
		inquiry: valueInquiry([0x81, 0x09, 0x04, xx, 0xff], PQAnswer, PQAnswerNibbles),
	}
}

/** CAM_Shutter: `04 0A` reset/up/down, `04 4A` direct. */
export const Shutter = { ...resetUpDown(0x0a), ...directPQ(0x4a) }

/** CAM_Iris: `04 0B` reset/up/down, `04 4B` direct. */
export const Iris = { ...resetUpDown(0x0b), ...directPQ(0x4b) }

/** CAM_Bright: `04 0D` reset/up/down, `04 4D` direct. */
export const Bright = { ...resetUpDown(0x0d), ...directPQ(0x4d) }

/** CAM_ExpComp amount: `04 0E` reset/up/down, `04 4E` direct. */
export const ExposureCompensation = { ...resetUpDown(0x0e), ...directPQ(0x4e) }

/** CAM_ExpComp On/Off: `8x 01 04 3E 0p FF`, 2 = on, 3 = off. */
export const ExposureCompensationOnOff = valueCommand([0x81, 0x01, 0x04, 0x3e, 0x00, 0xff], [9])
export const ExposureCompensationOnOffInquiry = valueInquiry(
	[0x81, 0x09, 0x04, 0x3e, 0xff],
	OneNibbleAnswer,
	OneNibbleAnswerNibbles,
)

/** CAM_Gain Limit: `8x 01 04 2C 0p FF`. */
export const GainLimit = valueCommand([0x81, 0x01, 0x04, 0x2c, 0x00, 0xff], [9])
export const GainLimitInquiry = valueInquiry([0x81, 0x09, 0x04, 0x2c, 0xff], OneNibbleAnswer, OneNibbleAnswerNibbles)

/** CAM_Back Light: `8x 01 04 33 0p FF`, 2 = on, 3 = off. */
export const Backlight = valueCommand([0x81, 0x01, 0x04, 0x33, 0x00, 0xff], [9])
export const BacklightInquiry = valueInquiry([0x81, 0x09, 0x04, 0x33, 0xff], OneNibbleAnswer, OneNibbleAnswerNibbles)

/**
 * CAM_WDRStrength: `04 21` reset/up/down, direct `8x 01 04 51 00 00 00 0p FF`,
 * inquiry `8x 09 04 51 FF` → `y0 50 00 00 00 0p FF`.
 */
export const WDRStrength = {
	...resetUpDown(0x21),
	direct: valueCommand([0x81, 0x01, 0x04, 0x51, 0x00, 0x00, 0x00, 0x00, 0xff], [15]),
	inquiry: valueInquiry([0x81, 0x09, 0x04, 0x51, 0xff], LastNibbleAnswer, LastNibbleAnswerNibbles),
}

/**
 * CAM_Flicker: `8x 01 04 23 0p FF`, 0 = off, 1 = 50 Hz, 2 = 60 Hz.  The
 * documented inquiry uses a different byte: `8x 09 04 55 FF`.
 */
export const Flicker = valueCommand([0x81, 0x01, 0x04, 0x23, 0x00, 0xff], [9])
export const FlickerInquiry = valueInquiry([0x81, 0x09, 0x04, 0x55, 0xff], OneNibbleAnswer, OneNibbleAnswerNibbles)
