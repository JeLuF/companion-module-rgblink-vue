import type { Expect, IsNever } from 'type-testing'
import { ModuleDefinedCommand } from '../visca/command.js'
import { ModuleDefinedInquiry } from '../visca/inquiry.js'
import {
	OneNibbleAnswer,
	OneNibbleAnswerNibbles,
	PQRSAnswer,
	PQRSAnswerNibbles,
	valueCommand,
	valueInquiry,
} from './value.js'

export const FocusStop = new ModuleDefinedCommand([0x81, 0x01, 0x04, 0x08, 0x00, 0xff])
export const FocusNearStandard = new ModuleDefinedCommand([0x81, 0x01, 0x04, 0x08, 0x03, 0xff])
export const FocusFarStandard = new ModuleDefinedCommand([0x81, 0x01, 0x04, 0x08, 0x02, 0xff])

export const FocusMode = {
	Auto: 'auto',
	Manual: 'manual',
} as const

export type FocusMode = (typeof FocusMode)[keyof typeof FocusMode]

export const FocusModeInquiry = new ModuleDefinedInquiry([0x81, 0x09, 0x04, 0x38, 0xff], {
	bytes: [0x90, 0x50, 0x00, 0xff],
	params: {
		mode: {
			nibbles: [5],
			convert: (param: number): FocusMode => {
				switch (param) {
					default:
					case 2:
						return 'auto'
					case 3:
						return 'manual'
				}
			},
		},
	},
})

/**
 * CAM_FocusModeInq as a raw value: `8x 09 04 38 FF` → `y0 50 0p FF`, p = 2
 * auto, 3 manual, 4 one push (Vue 4K).  Used by the focus mode feedback,
 * which must tell one push apart from auto.
 */
export const FocusModeValueInquiry = valueInquiry(
	[0x81, 0x09, 0x04, 0x38, 0xff],
	OneNibbleAnswer,
	OneNibbleAnswerNibbles,
)

export const SetFocusMode = new ModuleDefinedCommand([0x81, 0x01, 0x04, 0x38, 0x00, 0xff], {
	mode: {
		nibbles: [9],
		convert: (mode: FocusMode): number => {
			switch (mode) {
				// @ts-expect-error intentional fallthrough
				default:
					type assert_ModeIsNever = Expect<IsNever<typeof mode>>
				// autofocus seems least risky
				// eslint-disable-next-line no-fallthrough
				case 'auto':
					return 2
				case 'manual':
					return 3
			}
		},
	},
})

/** CAM_Focus Far (Variable): `8x 01 04 08 2p FF`, p = 0 (low) – F (high). */
export const FocusFarVariable = valueCommand([0x81, 0x01, 0x04, 0x08, 0x20, 0xff], [9])

/** CAM_Focus Near (Variable): `8x 01 04 08 3p FF`, p = 0 (low) – F (high). */
export const FocusNearVariable = valueCommand([0x81, 0x01, 0x04, 0x08, 0x30, 0xff], [9])

/** CAM_Focus Direct: `8x 01 04 48 0p 0q 0r 0s FF`. */
export const FocusDirect = valueCommand([0x81, 0x01, 0x04, 0x48, 0x00, 0x00, 0x00, 0x00, 0xff], [9, 11, 13, 15])

/** CAM_FocusPosInq: `8x 09 04 48 FF` → `y0 50 0p 0q 0r 0s FF`. */
export const FocusPositionInquiry = valueInquiry([0x81, 0x09, 0x04, 0x48, 0xff], PQRSAnswer, PQRSAnswerNibbles)

/** CAM_Zoom Focus Direct: `8x 01 04 47 0p 0q 0r 0s 0t 0u 0v 0w FF`. */
export const ZoomFocusDirect = new ModuleDefinedCommand(
	[0x81, 0x01, 0x04, 0x47, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0xff],
	{
		zoom: { nibbles: [9, 11, 13, 15] },
		focus: { nibbles: [17, 19, 21, 23] },
	},
)
