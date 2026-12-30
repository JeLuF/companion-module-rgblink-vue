import type { Nibbles } from '../utils/byte.js'
import { ModuleDefinedCommand } from '../visca/command.js'
import { ModuleDefinedInquiry } from '../visca/inquiry.js'

type CommandBytes = readonly [0x81, ...number[], 0xff]
type AnswerBytes = readonly [0x90, ...number[], 0xff]

type ValueParameter = { readonly value: { readonly nibbles: Nibbles } }

/** A command carrying a single numeric parameter named `value`. */
export type ValueCommand = ModuleDefinedCommand<ValueParameter>

/** An inquiry whose answer carries a single numeric parameter named `value`. */
export type ValueInquiry = ModuleDefinedInquiry<ValueParameter>

/**
 * Define a command with one numeric parameter.
 *
 * @param bytes
 *    The command bytes, with the parameter's nibbles set to zero.
 * @param nibbles
 *    The nibble offsets (big-endian) that hold the parameter.  Nibble 0 is the
 *    `8` of the leading `81` byte.
 */
export function valueCommand(bytes: CommandBytes, nibbles: Nibbles): ValueCommand {
	return new ModuleDefinedCommand(bytes, { value: { nibbles } })
}

/**
 * Define an inquiry whose answer contains one numeric parameter.
 *
 * @param inquiry
 *    The inquiry bytes.
 * @param answer
 *    The expected answer bytes, with the parameter's nibbles set to zero.
 * @param nibbles
 *    The nibble offsets in the answer that hold the parameter.
 */
export function valueInquiry(inquiry: CommandBytes, answer: AnswerBytes, nibbles: Nibbles): ValueInquiry {
	return new ModuleDefinedInquiry(inquiry, { bytes: answer, params: { value: { nibbles } } })
}

/**
 * The answer format `y0 50 0p FF`, used by many inquiries returning a single
 * nibble.
 */
export const OneNibbleAnswer = [0x90, 0x50, 0x00, 0xff] as const
export const OneNibbleAnswerNibbles: Nibbles = [5]

/**
 * The answer format `y0 50 pp FF`: a whole byte, used where the documented
 * `0p` values exceed 0xF (e.g. 4K white balance and video format codes).
 */
export const OneByteAnswerNibbles: Nibbles = [4, 5]

/** The answer format `y0 50 00 00 0p 0q FF` (one byte split over two nibbles). */
export const PQAnswer = [0x90, 0x50, 0x00, 0x00, 0x00, 0x00, 0xff] as const
export const PQAnswerNibbles: Nibbles = [9, 11]

/** The answer format `y0 50 0p 0q 0r 0s FF` (a 16-bit position). */
export const PQRSAnswer = [0x90, 0x50, 0x00, 0x00, 0x00, 0x00, 0xff] as const
export const PQRSAnswerNibbles: Nibbles = [5, 7, 9, 11]

/** The answer format `y0 50 00 00 00 0p FF`. */
export const LastNibbleAnswer = [0x90, 0x50, 0x00, 0x00, 0x00, 0x00, 0xff] as const
export const LastNibbleAnswerNibbles: Nibbles = [11]

/**
 * The nibbles of `pq` in a `81 01 04 XX 00 00 0p 0q FF` "direct" command.
 */
export const DirectPQNibbles: Nibbles = [13, 15]
