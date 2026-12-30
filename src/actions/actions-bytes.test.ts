import type { CompanionActionEvent, CompanionOptionValues } from '@companion-module/base'
import { describe, expect, test } from 'vitest'
import { MockContext } from '../__tests__/mock-context.js'
import type { VueInstance } from '../instance.js'
import { prettyBytes } from '../utils/pretty.js'
import type { Command } from '../visca/command.js'
import type { Inquiry } from '../visca/inquiry.js'
import type { VueActionId } from './actionid.js'
import { getAllActions } from './actions.js'

/**
 * A stand-in for the module instance that records the bytes of every command
 * sent and answers inquiries with canned values.
 */
class FakeInstance {
	sent: string[] = []
	logged: string[] = []
	#speed = 0x0c

	sendCommand(command: Command<any>, params?: object): void {
		this.sent.push(prettyBytes(command.toBytes(params as any)))
	}

	async sendInquiry(_inquiry: Inquiry<any>): Promise<null> {
		return null
	}

	log(level: string, msg: string): void {
		this.logged.push(`${level}: ${msg}`)
	}

	panTiltSpeed(): { panSpeed: number; tiltSpeed: number } {
		return { panSpeed: this.#speed, tiltSpeed: Math.min(this.#speed, 0x14) }
	}

	setPanTiltSpeed(speed: number): void {
		this.#speed = speed
	}

	increasePanTiltSpeed(): void {
		if (this.#speed < 0x18) this.#speed++
	}

	decreasePanTiltSpeed(): void {
		if (this.#speed > 0x01) this.#speed--
	}
}

function setup() {
	const fake = new FakeInstance()
	const actions = getAllActions(fake as unknown as VueInstance)
	const context = new MockContext()

	async function run(actionId: VueActionId, options: CompanionOptionValues = {}): Promise<string[]> {
		fake.sent = []
		const event: CompanionActionEvent = {
			id: 'test',
			controlId: '1/0/0',
			actionId,
			options,
			surfaceId: undefined,
		}
		await actions[actionId].callback(event, context)
		return fake.sent
	}

	return { fake, actions, run }
}

/** Normalize a spec byte string, with `8x` written as `81`, to `prettyBytes` form. */
function spec(bytes: string): string {
	return prettyBytes(bytes.split(' ').map((b) => parseInt(b, 16)))
}

/**
 * Every action, with options, and the bytes the RGBlink Vue manual (chapter
 * 6.1.2) specifies for it.  `null` bytes = the action sends nothing.
 */
const Cases: readonly (readonly [VueActionId, CompanionOptionValues, string | null])[] = [
	// Power
	['powerStandby', {}, '81 01 04 00 03 FF'],

	// Zoom
	['zoomI', {}, '81 01 04 07 02 FF'],
	['zoomO', {}, '81 01 04 07 03 FF'],
	['zoomS', {}, '81 01 04 07 00 FF'],
	['zoomIV', { value: 5 }, '81 01 04 07 25 FF'],
	['zoomOV', { value: 15 }, '81 01 04 07 3F FF'],
	['zoomD', { value: 0x1234 }, '81 01 04 47 01 02 03 04 FF'],

	// Focus
	['focusM', { bol: '0' }, '81 01 04 38 02 FF'],
	['focusM', { bol: '1' }, '81 01 04 38 03 FF'],
	['focusN', {}, '81 01 04 08 03 FF'],
	['focusF', {}, '81 01 04 08 02 FF'],
	['focusS', {}, '81 01 04 08 00 FF'],
	['focusNV', { value: 7 }, '81 01 04 08 37 FF'],
	['focusFV', { value: 2 }, '81 01 04 08 22 FF'],
	['focusD', { value: 0x0abc }, '81 01 04 48 00 0A 0B 0C FF'],
	['zoomFocusD', { zoom: 0x1234, focus: 0x5678 }, '81 01 04 47 01 02 03 04 05 06 07 08 FF'],

	// White balance
	['wb', { value: 0 }, '81 01 04 35 00 FF'],
	['wb', { value: 1 }, '81 01 04 35 01 FF'],
	['wb', { value: 2 }, '81 01 04 35 02 FF'],
	['wb', { value: 3 }, '81 01 04 35 03 FF'],
	['wb', { value: 4 }, '81 01 04 35 04 FF'],
	['wb', { value: 5 }, '81 01 04 35 05 FF'],
	['wb', { value: 6 }, '81 01 04 35 06 FF'],
	['wbOPT', {}, '81 01 04 10 05 FF'],
	['rGainReset', {}, '81 01 04 03 00 FF'],
	['rGainU', {}, '81 01 04 03 02 FF'],
	['rGainD', {}, '81 01 04 03 03 FF'],
	['rGainS', { value: 0xab }, '81 01 04 43 00 00 0A 0B FF'],
	['bGainReset', {}, '81 01 04 04 00 FF'],
	['bGainU', {}, '81 01 04 04 02 FF'],
	['bGainD', {}, '81 01 04 04 03 FF'],
	['bGainS', { value: 0x1f }, '81 01 04 44 00 00 01 0F FF'],

	// Exposure
	['expM', { val: '0' }, '81 01 04 39 00 FF'],
	['expM', { val: '1' }, '81 01 04 39 03 FF'],
	['expM', { val: '2' }, '81 01 04 39 0A FF'],
	['expM', { val: '3' }, '81 01 04 39 0B FF'],
	['expM', { val: '4' }, '81 01 04 39 0D FF'],
	['shutR', {}, '81 01 04 0A 00 FF'],
	['shutU', {}, '81 01 04 0A 02 FF'],
	['shutD', {}, '81 01 04 0A 03 FF'],
	['shutS', { value: 0x12 }, '81 01 04 4A 00 00 01 02 FF'],
	['irisR', {}, '81 01 04 0B 00 FF'],
	['irisU', {}, '81 01 04 0B 02 FF'],
	['irisD', {}, '81 01 04 0B 03 FF'],
	['irisS', { value: 0x0d }, '81 01 04 4B 00 00 00 0D FF'],
	['gainLimit', { value: 9 }, '81 01 04 2C 09 FF'],
	['brightR', {}, '81 01 04 0D 00 FF'],
	['brightU', {}, '81 01 04 0D 02 FF'],
	['brightD', {}, '81 01 04 0D 03 FF'],
	['brightS', { value: 0x1b }, '81 01 04 4D 00 00 01 0B FF'],
	['expCompOnOff', { value: 2 }, '81 01 04 3E 02 FF'],
	['expCompOnOff', { value: 3 }, '81 01 04 3E 03 FF'],
	['expCompR', {}, '81 01 04 0E 00 FF'],
	['expCompU', {}, '81 01 04 0E 02 FF'],
	['expCompD', {}, '81 01 04 0E 03 FF'],
	['expCompS', { value: 0x07 }, '81 01 04 4E 00 00 00 07 FF'],
	['backlight', { value: 2 }, '81 01 04 33 02 FF'],
	['backlight', { value: 3 }, '81 01 04 33 03 FF'],
	['wdrR', {}, '81 01 04 21 00 FF'],
	['wdrU', {}, '81 01 04 21 02 FF'],
	['wdrD', {}, '81 01 04 21 03 FF'],
	['wdrS', { value: 5 }, '81 01 04 51 00 00 00 05 FF'],
	['flicker', { value: 0 }, '81 01 04 23 00 FF'],
	['flicker', { value: 1 }, '81 01 04 23 01 FF'],
	['flicker', { value: 2 }, '81 01 04 23 02 FF'],

	// Image
	['apertureR', {}, '81 01 04 02 00 FF'],
	['apertureU', {}, '81 01 04 02 02 FF'],
	['apertureD', {}, '81 01 04 02 03 FF'],
	['apertureS', { value: 0x0c }, '81 01 04 42 00 00 00 0C FF'],
	['nr2d', { value: 7 }, '81 01 04 53 07 FF'],
	['nr3d', { value: 8 }, '81 01 04 54 08 FF'],
	['gamma', { value: 4 }, '81 01 04 5B 04 FF'],
	['saturation', { value: 14 }, '81 01 04 49 00 00 00 0E FF'],
	['brightness', { value: 0x80 }, '81 01 04 A1 00 00 08 00 FF'],
	['contrast', { value: 0x3c }, '81 01 04 A2 00 00 03 0C FF'],
	['mirror', { value: 2 }, '81 01 04 61 02 FF'],
	['mirror', { value: 3 }, '81 01 04 61 03 FF'],
	['pictureFlip', { value: 2 }, '81 01 04 66 02 FF'],
	['pictureFlip', { value: 3 }, '81 01 04 66 03 FF'],
	['flip', { value: 0 }, '81 01 04 A4 00 FF'],
	['flip', { value: 3 }, '81 01 04 A4 03 FF'],

	// Presets
	['setPreset', { isText: false, presetAsNumber: 200 }, '81 01 04 3F 01 C8 FF'],
	['recallPreset', { isText: false, presetAsNumber: 95 }, '81 01 04 3F 02 5F FF'],
	['clearPreset', { isText: false, presetAsNumber: 254 }, '81 01 04 3F 00 FE FF'],
	['recallPreset', { isText: true, presetAsText: '12' }, '81 01 04 3F 02 0C FF'],

	// Pan/tilt (default module pan/tilt speed is 0x0C)
	['up', {}, '81 01 06 01 0C 0C 03 01 FF'],
	['down', {}, '81 01 06 01 0C 0C 03 02 FF'],
	['left', {}, '81 01 06 01 0C 0C 01 03 FF'],
	['right', {}, '81 01 06 01 0C 0C 02 03 FF'],
	['upLeft', {}, '81 01 06 01 0C 0C 01 01 FF'],
	['upRight', {}, '81 01 06 01 0C 0C 02 01 FF'],
	['downLeft', {}, '81 01 06 01 0C 0C 01 02 FF'],
	['downRight', {}, '81 01 06 01 0C 0C 02 02 FF'],
	['stop', {}, '81 01 06 01 0C 0C 03 03 FF'],
	['home', {}, '81 01 06 04 FF'],
	['ptReset', {}, '81 01 06 05 FF'],
	[
		'moveAbsolutePosition',
		{ panPosAsNumber: 0x1234, tiltPosAsNumber: 0x0567, panSpeed: 12, tiltSpeed: 10 },
		'81 01 06 02 0C 0A 01 02 03 04 00 05 06 07 FF',
	],
	[
		'moveRelativePosition',
		{ panDelta: -1, tiltDelta: 16, panSpeed: 24, tiltSpeed: 20 },
		'81 01 06 03 18 14 0F 0F 0F 0F 00 00 01 00 FF',
	],
	[
		'ptLimitSet',
		{ corner: 1, panPosAsNumber: 0x0100, tiltPosAsNumber: 0x0200 },
		'81 01 06 07 00 01 00 01 00 00 00 02 00 00 FF',
	],
	[
		'ptLimitSet',
		{ corner: 0, panPosAsNumber: 0xf670, tiltPosAsNumber: 0xfe50 },
		'81 01 06 07 00 00 0F 06 07 00 0F 0E 05 00 FF',
	],
	['ptLimitClear', { corner: 1 }, '81 01 06 07 01 01 07 0F 0F 0F 07 0F 0F 0F FF'],
	['ptLimitClear', { corner: 0 }, '81 01 06 07 01 00 07 0F 0F 0F 07 0F 0F 0F FF'],
	['ptSpeedSet', { speed: 3 }, null],
	['ptSpeedU', {}, null],
	['ptSpeedD', {}, null],

	// OSD
	['onScreenDisplay', { state: 'open' }, '81 01 06 06 02 FF'],
	['onScreenDisplay', { state: 'close' }, '81 01 06 06 03 FF'],
	['onScreenDisplayNavigate', { direction: 'up' }, '81 01 06 01 0E 0E 03 01 FF'],
	['onScreenDisplayNavigate', { direction: 'down' }, '81 01 06 01 0E 0E 03 02 FF'],
	['onScreenDisplayNavigate', { direction: 'left' }, '81 01 06 01 0E 0E 01 03 FF'],
	['onScreenDisplayNavigate', { direction: 'right' }, '81 01 06 01 0E 0E 02 03 FF'],

	// System
	['videoFormat', { value: 0x0 }, '81 01 06 35 00 00 FF'],
	['videoFormat', { value: 0xe }, '81 01 06 35 00 0E FF'],
	['irReceive', { value: 2 }, '81 01 06 08 02 FF'],
	['irReceive', { value: 3 }, '81 01 06 08 03 FF'],
	['tally', { value: 0 }, '81 01 7E 01 0A 00 00 FF'],
	['tally', { value: 1 }, '81 01 7E 01 0A 00 01 FF'],
	['tally', { value: 3 }, '81 01 7E 01 0A 00 03 FF'],

	// Vue 4K only (RGBlink 4K Vue manual, chapter 7.2)
	['wb', { value: 0x33 }, '81 01 04 35 33 FF'],
	['wb', { value: 0x13 }, '81 01 04 35 13 FF'],
	['videoFormat', { value: 0x1c }, '81 01 06 35 00 1C FF'],
	['videoFormat', { value: 0x1e }, '81 01 06 35 00 1E FF'],
	['trackingMode', { value: 0 }, '81 0A 01 32 00 00 02 00 FF'],
	['trackingMode', { value: 4 }, '81 0A 01 32 00 00 02 04 FF'],
	['trackingSensitivity', { value: 2 }, '81 01 0B 00 02 02 FF'],
	['trackingFigureSize', { value: 3 }, '81 01 0B 02 01 03 FF'],
	['trackingFigurePosition', { value: 2 }, '81 01 0B 02 02 02 FF'],
	['trackingLostAction', { value: 1 }, '81 01 0B 00 04 01 FF'],
	['trackingLostTime', { value: 5 }, '81 01 0B 00 03 05 FF'],
	['trackingLostTime', { value: 0x3c }, '81 01 0B 00 03 3C FF'],
	['focusOnePushMode', {}, '81 01 04 38 04 FF'],
	['afSensitivity', { value: 1 }, '81 01 04 58 01 FF'],
	['afSensitivity', { value: 3 }, '81 01 04 58 03 FF'],
	['afZone', { value: 0 }, '81 01 04 AA 00 FF'],
	['afZone', { value: 5 }, '81 01 04 AA 05 FF'],
	['awbSensitivity', { value: 0 }, '81 01 04 A9 00 FF'],
	['awbSensitivity', { value: 2 }, '81 01 04 A9 02 FF'],
	['gainR', {}, '81 01 04 0C 00 FF'],
	['gainU', {}, '81 01 04 0C 02 FF'],
	['gainD', {}, '81 01 04 0C 03 FF'],
	['gainS', { value: 14 }, '81 01 04 4C 00 00 00 0E FF'],
	['lowLight', { value: 1 }, '81 01 04 2D 01 FF'],
	['lowLight', { value: 0 }, '81 01 04 2D 00 FF'],
	['pictureEffect', { value: 4 }, '81 01 04 63 04 FF'],
	['pictureEffect', { value: 0 }, '81 01 04 63 00 FF'],

	// Custom
	['custom', { custom: '81 01 04 00 02 FF', command_parameters: '' }, '81 01 04 00 02 FF'],
]

describe('every action sends the bytes from the RGBlink Vue / Vue 4K manuals', () => {
	test.each(Cases)('%s %o', async (actionId, options, expected) => {
		const { fake, run } = setup()
		const sent = await run(actionId, options)
		expect(fake.logged).toEqual([])
		expect(sent).toEqual(expected === null ? [] : [spec(expected)])
	})

	test('every action is covered', () => {
		const { actions } = setup()
		const covered = new Set(Cases.map(([id]) => id))
		const uncovered = Object.keys(actions).filter((id) => !covered.has(id as VueActionId))
		expect(uncovered).toEqual([])
	})
})

describe('pan/tilt speed actions affect subsequent drive commands', () => {
	test('set, up, down', async () => {
		const { run } = setup()
		await run('ptSpeedSet', { speed: 0x18 })
		expect(await run('left')).toEqual([spec('81 01 06 01 18 14 01 03 FF')])
		await run('ptSpeedD')
		expect(await run('left')).toEqual([spec('81 01 06 01 17 14 01 03 FF')])
		await run('ptSpeedSet', { speed: 1 })
		await run('ptSpeedU')
		expect(await run('up')).toEqual([spec('81 01 06 01 02 02 03 01 FF')])
	})
})

describe('invalid options are rejected without sending', () => {
	test.each([
		['zoomD', { value: 0x10000 }],
		['wb', { value: 0x20 }],
		['videoFormat', { value: 0x1f }],
		['trackingLostTime', { value: 0x3d }],
		['gainS', { value: 15 }],
		['gainLimit', { value: 16 }],
		['setPreset', { isText: false, presetAsNumber: 255 }],
		['recallPreset', { isText: true, presetAsText: 'abc' }],
		['tally', { value: 2 }],
		['moveRelativePosition', { panDelta: 0x8000, tiltDelta: 0, panSpeed: 1, tiltSpeed: 1 }],
		['ptLimitClear', { corner: 2 }],
	] as const)('%s %o', async (actionId, options) => {
		const { fake, run } = setup()
		const sent = await run(actionId, options)
		expect(sent).toEqual([])
		expect(fake.logged.length).toBe(1)
	})
})

describe('IR receive toggle asks the camera first', () => {
	test.each([
		[0x2, '81 01 06 08 03 FF'],
		[0x3, '81 01 06 08 02 FF'],
	])('camera reports %i', async (current, expected) => {
		const { fake, run } = setup()
		fake.sendInquiry = (async () => ({ value: current })) as unknown as typeof fake.sendInquiry
		expect(await run('irReceive', { value: 'toggle' })).toEqual([spec(expected)])
		expect(fake.logged).toEqual([])
	})

	test('failed inquiry sends nothing', async () => {
		const { fake, run } = setup()
		expect(await run('irReceive', { value: 'toggle' })).toEqual([])
		expect(fake.logged.length).toBe(1)
	})
})
