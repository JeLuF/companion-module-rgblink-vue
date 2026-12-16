import type { VueInstance } from '../instance.js'
import { ModuleDefinedCommand } from '../visca/command.js'
import { ModuleDefinedInquiry } from '../visca/inquiry.js'
import { valueCommand } from './value.js'

export const PanTiltPositionInquiry = new ModuleDefinedInquiry([0x81, 0x09, 0x06, 0x12, 0xff], {
	bytes: [0x90, 0x50, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0xff],
	params: {
		panPosition: {
			nibbles: [5, 7, 9, 11],
		},
		tiltPosition: {
			nibbles: [13, 15, 17, 19],
		},
	},
})

export const MoveToAbsolutePanTilt = new ModuleDefinedCommand(
	[0x81, 0x01, 0x06, 0x02, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0xff],
	{
		panSpeed: {
			nibbles: [8, 9],
		},
		tiltSpeed: {
			nibbles: [10, 11],
		},
		panPosition: {
			nibbles: [13, 15, 17, 19],
		},
		tiltPosition: {
			nibbles: [21, 23, 25, 27],
		},
	},
)

export const PanTiltAction = {
	Up: 0,
	Down: 1,
	Left: 2,
	Right: 3,
	UpLeft: 4,
	UpRight: 5,
	DownLeft: 6,
	DownRight: 7,
	Stop: 8,
} as const

export type PanTiltAction = (typeof PanTiltAction)[keyof typeof PanTiltAction]

export const PanTiltDirection: Record<PanTiltAction, readonly [number, number]> = {
	[PanTiltAction.Up]: [0x03, 0x01],
	[PanTiltAction.Down]: [0x03, 0x02],
	[PanTiltAction.Left]: [0x01, 0x03],
	[PanTiltAction.Right]: [0x02, 0x03],
	[PanTiltAction.UpLeft]: [0x01, 0x01],
	[PanTiltAction.UpRight]: [0x02, 0x01],
	[PanTiltAction.DownLeft]: [0x01, 0x02],
	[PanTiltAction.DownRight]: [0x02, 0x02],
	[PanTiltAction.Stop]: [0x03, 0x03],
}

export function sendPanTiltCommand(
	instance: VueInstance,
	direction: readonly [number, number],
	panSpeed: number,
	tiltSpeed: number,
): void {
	const command = new ModuleDefinedCommand([0x81, 0x01, 0x06, 0x01, panSpeed, tiltSpeed, ...direction, 0xff])
	instance.sendCommand(command)
}

export const PanTiltHome = new ModuleDefinedCommand([0x81, 0x01, 0x06, 0x04, 0xff])

/** Pan_tiltDrive Reset: `8x 01 06 05 FF` (re-initializes the pan/tilt mechanism). */
export const PanTiltReset = new ModuleDefinedCommand([0x81, 0x01, 0x06, 0x05, 0xff])

/** Pan_tiltDrive RelativePosition: `8x 01 06 03 VV WW 0Y 0Y 0Y 0Y 0Z 0Z 0Z 0Z FF`. */
export const MoveRelativePanTilt = new ModuleDefinedCommand(
	[0x81, 0x01, 0x06, 0x03, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0xff],
	{
		panSpeed: {
			nibbles: [8, 9],
		},
		tiltSpeed: {
			nibbles: [10, 11],
		},
		panDelta: {
			nibbles: [13, 15, 17, 19],
		},
		tiltDelta: {
			nibbles: [21, 23, 25, 27],
		},
	},
)

/** The corner a pan/tilt limit applies to: `W` in the limit commands. */
export const PanTiltLimitCorner = {
	DownLeft: 0,
	UpRight: 1,
} as const

/** Pan-tiltLimitSet Set: `8x 01 06 07 00 0W 0Y 0Y 0Y 0Y 0Z 0Z 0Z 0Z FF`. */
export const PanTiltLimitSet = new ModuleDefinedCommand(
	[0x81, 0x01, 0x06, 0x07, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0xff],
	{
		corner: {
			nibbles: [11],
		},
		panPosition: {
			nibbles: [13, 15, 17, 19],
		},
		tiltPosition: {
			nibbles: [21, 23, 25, 27],
		},
	},
)

/** Pan-tiltLimitSet Clear: `8x 01 06 07 01 0W 07 0F 0F 0F 07 0F 0F 0F FF`. */
export const PanTiltLimitClear = valueCommand(
	[0x81, 0x01, 0x06, 0x07, 0x01, 0x00, 0x07, 0x0f, 0x0f, 0x0f, 0x07, 0x0f, 0x0f, 0x0f, 0xff],
	[11],
)
