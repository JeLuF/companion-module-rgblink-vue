import { ModuleDefinedCommand } from '../visca/command.js'
import { PQRSAnswer, PQRSAnswerNibbles, valueCommand, valueInquiry } from './value.js'

export const ZoomStop = new ModuleDefinedCommand([0x81, 0x01, 0x04, 0x07, 0x00, 0xff])
export const ZoomIn = new ModuleDefinedCommand([0x81, 0x01, 0x04, 0x07, 0x02, 0xff])
export const ZoomOut = new ModuleDefinedCommand([0x81, 0x01, 0x04, 0x07, 0x03, 0xff])

/** CAM_Zoom Tele (Variable): `8x 01 04 07 2p FF`, p = 0 (low) – F (high). */
export const ZoomInVariable = valueCommand([0x81, 0x01, 0x04, 0x07, 0x20, 0xff], [9])

/** CAM_Zoom Wide (Variable): `8x 01 04 07 3p FF`, p = 0 (low) – F (high). */
export const ZoomOutVariable = valueCommand([0x81, 0x01, 0x04, 0x07, 0x30, 0xff], [9])

/** CAM_Zoom Direct: `8x 01 04 47 0p 0q 0r 0s FF`. */
export const ZoomDirect = valueCommand([0x81, 0x01, 0x04, 0x47, 0x00, 0x00, 0x00, 0x00, 0xff], [9, 11, 13, 15])

/** CAM_ZoomPosInq: `8x 09 04 47 FF` → `y0 50 0p 0q 0r 0s FF`. */
export const ZoomPositionInquiry = valueInquiry([0x81, 0x09, 0x04, 0x47, 0xff], PQRSAnswer, PQRSAnswerNibbles)
