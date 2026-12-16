import type { Expect, IsNever } from 'type-testing'
import { ModuleDefinedCommand } from '../visca/command.js'
import { ModuleDefinedInquiry } from '../visca/inquiry.js'

export const OnScreenDisplayMenuState = {
	Open: 'open',
	Close: 'close',
} as const

export type OnScreenDisplayMenuState = (typeof OnScreenDisplayMenuState)[keyof typeof OnScreenDisplayMenuState]

export const OnScreenDisplayInquiry = new ModuleDefinedInquiry([0x81, 0x09, 0x06, 0x06, 0xff], {
	bytes: [0x90, 0x50, 0x00, 0xff],
	params: {
		state: {
			nibbles: [5],
			convert: (param: number): OnScreenDisplayMenuState => {
				switch (param) {
					case 0x2:
						return 'open'
					default:
					case 0x3:
						return 'close'
				}
			},
		},
	},
})

/**
 * SYS_Menu ON.  The RGBlink manual prints this as `8x 01 04 06 06 02 FF`, which
 * is almost certainly a typo for the standard `8x 01 06 06 02 FF` (matching the
 * documented menu inquiry `8x 09 06 06 FF`).
 */
export const OnScreenDisplayOpen = new ModuleDefinedCommand([0x81, 0x01, 0x06, 0x06, 0x02, 0xff])

/** SYS_Menu OFF (see `OnScreenDisplayOpen` regarding the manual's typo). */
export const OnScreenDisplayClose = new ModuleDefinedCommand([0x81, 0x01, 0x06, 0x06, 0x03, 0xff])

export const OSDNavigateDirection = {
	Up: 'up',
	Right: 'right',
	Down: 'down',
	Left: 'left',
} as const

export type OSDNavigateDirection = (typeof OSDNavigateDirection)[keyof typeof OSDNavigateDirection]

// Menu navigation isn't in the RGBlink Vue documentation, but works: while the
// menu is open, pan/tilt drive commands move the menu cursor.  (Enter/Back
// commands `06 06 05`/`06 06 04` are rejected with a syntax error, and neither
// `7E 01 02 00 01` nor `06 06 10` works either.)
export const OnScreenDisplayNavigate = new ModuleDefinedCommand(
	[0x81, 0x01, 0x06, 0x01, 0x0e, 0x0e, 0x00, 0x00, 0xff],
	{
		direction: {
			nibbles: [13, 15],
			convert: (direction: OSDNavigateDirection): number => {
				switch (direction) {
					case 'up':
						return 0x31
					case 'right':
						return 0x23
					// @ts-expect-error intentional fallthrough
					default:
						type assert_DirectionIsNever = Expect<IsNever<typeof direction>>
					// eslint-disable-next-line no-fallthrough
					case 'down':
						return 0x32
					case 'left':
						return 0x13
				}
			},
		},
	},
)
