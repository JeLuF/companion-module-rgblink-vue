// Commands documented only in the RGBlink 4K Vue PTZ camera manual (V1.1,
// chapter 7.2).  The Vue (1080p) manual doesn't list them.

import { ModuleDefinedCommand } from '../visca/command.js'
import {
	DirectPQNibbles,
	OneByteAnswerNibbles,
	OneNibbleAnswer,
	OneNibbleAnswerNibbles,
	valueCommand,
	valueInquiry,
} from './value.js'

/**
 * Tracking Mode: printed as `8x 0A 01 32 00 00 02 0p FF`, p = 0 off,
 * 1 real-time, 2 stage, 3 area, 4 intelligent framing.
 */
export const TrackingMode = valueCommand([0x81, 0x0a, 0x01, 0x32, 0x00, 0x00, 0x02, 0x00, 0xff], [15])

/**
 * Tracking Mode Inq: `8x 09 01 32 FF` → `y0 50 0p FF`.  The Vue (1080p)
 * answers it with a syntax error, which is how the module tells the models
 * apart.
 */
export const TrackingModeInquiry = valueInquiry([0x81, 0x09, 0x01, 0x32, 0xff], OneNibbleAnswer, OneNibbleAnswerNibbles)

/** A tracking setting `8x 01 0B XX YY 0p FF` with inquiry `8x 09 0B XX YY FF`. */
function trackingSetting(xx: number, yy: number) {
	return {
		command: valueCommand([0x81, 0x01, 0x0b, xx, yy, 0x00, 0xff], [11]),
		inquiry: valueInquiry([0x81, 0x09, 0x0b, xx, yy, 0xff], OneNibbleAnswer, OneNibbleAnswerNibbles),
	}
}

/** Tracking Sensitivity: p = 0 high, 1 medium, 2 low. */
export const TrackingSensitivity = trackingSetting(0x00, 0x02)

/** Tracking Figure Size: p = 0 half-body, 1 close-up, 2 full-body, 3 custom. */
export const TrackingFigureSize = trackingSetting(0x02, 0x01)

/** Tracking Figure Size Custom Level: p = 0 left, 1 center, 2 right (as documented). */
export const TrackingFigurePosition = trackingSetting(0x02, 0x02)

/** Tracking Lost Target Action: p = 0 home, 1 preset 0, 2 last position. */
export const TrackingLostAction = trackingSetting(0x00, 0x04)

/**
 * Tracking Target Lost Time: documented as `8x 01 0B 00 03 0p FF` with
 * p = 0 – 0x3C, so the parameter is treated as a whole byte.
 */
export const TrackingLostTime = {
	command: valueCommand([0x81, 0x01, 0x0b, 0x00, 0x03, 0x00, 0xff], [10, 11]),
	inquiry: valueInquiry([0x81, 0x09, 0x0b, 0x00, 0x03, 0xff], OneNibbleAnswer, OneByteAnswerNibbles),
}

/** CAM_Focus One Push mode: `8x 01 04 38 04 FF`. */
export const FocusOnePushMode = new ModuleDefinedCommand([0x81, 0x01, 0x04, 0x38, 0x04, 0xff])

/** CAM_AF Sensitivity: `8x 01 04 58 0p FF`, p = 1 high, 2 normal, 3 low. */
export const AFSensitivity = valueCommand([0x81, 0x01, 0x04, 0x58, 0x00, 0xff], [9])
export const AFSensitivityInquiry = valueInquiry(
	[0x81, 0x09, 0x04, 0x58, 0xff],
	OneNibbleAnswer,
	OneNibbleAnswerNibbles,
)

/**
 * CAM_AF Zone: `8x 01 04 AA 0p FF`, p = 0 front, 1 "Beting" (as printed),
 * 2 meeting, 3 education, 4 moving, 5 middle.
 */
export const AFZone = valueCommand([0x81, 0x01, 0x04, 0xaa, 0x00, 0xff], [9])
export const AFZoneInquiry = valueInquiry([0x81, 0x09, 0x04, 0xaa, 0xff], OneNibbleAnswer, OneNibbleAnswerNibbles)

/** CAM_AWB Sensitivity: `8x 01 04 A9 0p FF`, p = 0 low, 1 normal, 2 high. */
export const AWBSensitivity = valueCommand([0x81, 0x01, 0x04, 0xa9, 0x00, 0xff], [9])
export const AWBSensitivityInquiry = valueInquiry(
	[0x81, 0x09, 0x04, 0xa9, 0xff],
	OneNibbleAnswer,
	OneNibbleAnswerNibbles,
)

/**
 * Gain Reset/Up/Down: `8x 01 04 0C 00/02/03 FF`.  (The manual lists these
 * under "CAM_Gain Limit"; `0C` is the standard VISCA gain command.)
 */
export const Gain = {
	reset: new ModuleDefinedCommand([0x81, 0x01, 0x04, 0x0c, 0x00, 0xff]),
	up: new ModuleDefinedCommand([0x81, 0x01, 0x04, 0x0c, 0x02, 0xff]),
	down: new ModuleDefinedCommand([0x81, 0x01, 0x04, 0x0c, 0x03, 0xff]),
	/** CAM_Gain: `8x 01 04 4C 00 00 0p 0q FF`, pq = 0 – 14.  No inquiry is documented. */
	direct: valueCommand([0x81, 0x01, 0x04, 0x4c, 0x00, 0x00, 0x00, 0x00, 0xff], DirectPQNibbles),
}

/** CAM_Low-Light Mode: `8x 01 04 2D 0p FF`, note p = 1 on, 0 off.  No inquiry is documented. */
export const LowLightMode = valueCommand([0x81, 0x01, 0x04, 0x2d, 0x00, 0xff], [9])

/** CAM_Picture effect: `8x 01 04 63 0p FF`, p = 0 off, 4 black & white. */
export const PictureEffect = valueCommand([0x81, 0x01, 0x04, 0x63, 0x00, 0xff], [9])
export const PictureEffectInquiry = valueInquiry(
	[0x81, 0x09, 0x04, 0x63, 0xff],
	OneNibbleAnswer,
	OneNibbleAnswerNibbles,
)
