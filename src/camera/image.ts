import { ModuleDefinedCommand } from '../visca/command.js'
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

/** CAM_Aperture (sharpness): `04 02` reset/up/down, `04 42` direct. */
export const Aperture = {
	reset: new ModuleDefinedCommand([0x81, 0x01, 0x04, 0x02, 0x00, 0xff]),
	up: new ModuleDefinedCommand([0x81, 0x01, 0x04, 0x02, 0x02, 0xff]),
	down: new ModuleDefinedCommand([0x81, 0x01, 0x04, 0x02, 0x03, 0xff]),
	direct: valueCommand([0x81, 0x01, 0x04, 0x42, 0x00, 0x00, 0x00, 0x00, 0xff], DirectPQNibbles),
	inquiry: valueInquiry([0x81, 0x09, 0x04, 0x42, 0xff], PQAnswer, PQAnswerNibbles),
}

/** CAM_NR (2D): `8x 01 04 53 0p FF`, p = 0 (off) – 7. */
export const NoiseReduction2D = valueCommand([0x81, 0x01, 0x04, 0x53, 0x00, 0xff], [9])
export const NoiseReduction2DInquiry = valueInquiry(
	[0x81, 0x09, 0x04, 0x53, 0xff],
	OneNibbleAnswer,
	OneNibbleAnswerNibbles,
)

/** CAM_NR (3D): `8x 01 04 54 0p FF`, p = 0 (off) – 8. */
export const NoiseReduction3D = valueCommand([0x81, 0x01, 0x04, 0x54, 0x00, 0xff], [9])
export const NoiseReduction3DInquiry = valueInquiry(
	[0x81, 0x09, 0x04, 0x54, 0xff],
	OneNibbleAnswer,
	OneNibbleAnswerNibbles,
)

/** CAM_Gamma: `8x 01 04 5B 0p FF`, p = 0 – 4. */
export const Gamma = valueCommand([0x81, 0x01, 0x04, 0x5b, 0x00, 0xff], [9])
export const GammaInquiry = valueInquiry([0x81, 0x09, 0x04, 0x5b, 0xff], OneNibbleAnswer, OneNibbleAnswerNibbles)

/** CAM_ColorSaturation: `8x 01 04 49 00 00 00 0p FF`, p = 0 (60%) – E (200%). */
export const Saturation = valueCommand([0x81, 0x01, 0x04, 0x49, 0x00, 0x00, 0x00, 0x00, 0xff], [15])
export const SaturationInquiry = valueInquiry([0x81, 0x09, 0x04, 0x49, 0xff], LastNibbleAnswer, LastNibbleAnswerNibbles)

/** CAM_Brightness: `8x 01 04 A1 00 00 0p 0q FF`. */
export const Brightness = valueCommand([0x81, 0x01, 0x04, 0xa1, 0x00, 0x00, 0x00, 0x00, 0xff], DirectPQNibbles)
export const BrightnessInquiry = valueInquiry([0x81, 0x09, 0x04, 0xa1, 0xff], PQAnswer, PQAnswerNibbles)

/** CAM_Contrast: `8x 01 04 A2 00 00 0p 0q FF`. */
export const Contrast = valueCommand([0x81, 0x01, 0x04, 0xa2, 0x00, 0x00, 0x00, 0x00, 0xff], DirectPQNibbles)
export const ContrastInquiry = valueInquiry([0x81, 0x09, 0x04, 0xa2, 0xff], PQAnswer, PQAnswerNibbles)

/** CAM_LR_Reverse (mirror): `8x 01 04 61 0p FF`, 2 = on, 3 = off. */
export const Mirror = valueCommand([0x81, 0x01, 0x04, 0x61, 0x00, 0xff], [9])
export const MirrorInquiry = valueInquiry([0x81, 0x09, 0x04, 0x61, 0xff], OneNibbleAnswer, OneNibbleAnswerNibbles)

/** CAM_PictureFlip (vertical): `8x 01 04 66 0p FF`, 2 = on, 3 = off. */
export const PictureFlip = valueCommand([0x81, 0x01, 0x04, 0x66, 0x00, 0xff], [9])
export const PictureFlipInquiry = valueInquiry([0x81, 0x09, 0x04, 0x66, 0xff], OneNibbleAnswer, OneNibbleAnswerNibbles)

/** CAM_Flip: `8x 01 04 A4 0p FF`, 0 = off, 1 = H, 2 = V, 3 = H+V. */
export const Flip = valueCommand([0x81, 0x01, 0x04, 0xa4, 0x00, 0xff], [9])
export const FlipInquiry = valueInquiry([0x81, 0x09, 0x04, 0xa4, 0xff], OneNibbleAnswer, OneNibbleAnswerNibbles)
