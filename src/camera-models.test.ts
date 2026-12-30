import type { CompanionActionEvent } from '@companion-module/base'
import { describe, expect, test } from 'vitest'
import { MockContext } from './__tests__/mock-context.js'
import { getActions } from './actions/actions.js'
import {
	gammaChoices,
	noiseReduction2DChoices,
	videoFormatChoices,
	whiteBalanceModeChoices,
} from './actions/model-choices.js'
import { CameraModel } from './camera/model.js'
import { modelFromTrackingModeReply } from './detect-model.js'
import type { VueInstance } from './instance.js'
import { getPresets } from './presets/presets.js'
import { CameraSyntaxError } from './visca/port.js'

const Models = [CameraModel.Vue, CameraModel.Vue4K, CameraModel.Unknown] as const

const Only4K = ['trackingMode', 'trackingSensitivity', 'afZone', 'awbSensitivity', 'gainS', 'lowLight', 'pictureEffect']
const Only1080p = ['tally']

function definedIds(model: CameraModel): Set<string> {
	const actions = getActions({} as VueInstance, model)
	return new Set(Object.keys(actions).filter((id) => actions[id as keyof typeof actions] !== undefined))
}

describe('actions per model', () => {
	test('Vue (1080p): tally, no 4K features', () => {
		const ids = definedIds(CameraModel.Vue)
		for (const id of Only1080p) expect(ids.has(id), id).toBe(true)
		for (const id of Only4K) expect(ids.has(id), id).toBe(false)
	})

	test('Vue 4K: 4K features, no tally', () => {
		const ids = definedIds(CameraModel.Vue4K)
		for (const id of Only4K) expect(ids.has(id), id).toBe(true)
		for (const id of Only1080p) expect(ids.has(id), id).toBe(false)
	})

	test('unknown model: everything', () => {
		const ids = definedIds(CameraModel.Unknown)
		for (const id of [...Only4K, ...Only1080p]) expect(ids.has(id), id).toBe(true)
		const all = new Set([...definedIds(CameraModel.Vue), ...definedIds(CameraModel.Vue4K)])
		expect([...all].filter((id) => !ids.has(id))).toEqual([])
	})
})

describe('choices per model', () => {
	const values = (choices: readonly (readonly [number, string])[]) => choices.map(([v]) => v)

	test('white balance', () => {
		expect(values(whiteBalanceModeChoices(CameraModel.Vue)).sort((a, b) => a - b)).toEqual([0, 1, 2, 3, 4, 5, 6])
		const k4 = whiteBalanceModeChoices(CameraModel.Vue4K)
		expect(k4.length).toBe(3 + 48)
		expect(k4).toContainEqual([0x33, '7100K'])
		expect(k4).toContainEqual([0x06, '6500K'])
		expect(values(k4)).not.toContain(0x20) // the manual skips 0x20
		expect(new Set(values(k4)).size).toBe(k4.length)
		expect(whiteBalanceModeChoices(CameraModel.Unknown)).toEqual(k4)
	})

	test('video formats', () => {
		expect(values(videoFormatChoices(CameraModel.Vue))).toContain(0x02) // 1080i60
		expect(values(videoFormatChoices(CameraModel.Vue))).not.toContain(0x1c)
		expect(values(videoFormatChoices(CameraModel.Vue4K))).toContain(0x1c) // 4Kp60
		expect(values(videoFormatChoices(CameraModel.Vue4K))).not.toContain(0x02)
		const unknown = values(videoFormatChoices(CameraModel.Unknown))
		expect(unknown).toContain(0x02)
		expect(unknown).toContain(0x1c)
		expect(new Set(unknown).size).toBe(unknown.length)
	})

	test('gamma and 2D noise reduction differ', () => {
		expect(gammaChoices(CameraModel.Vue)[0]).toEqual([0, 'Default'])
		expect(gammaChoices(CameraModel.Vue4K)[1]).toEqual([1, '0.48'])
		expect(noiseReduction2DChoices(CameraModel.Vue).at(-1)).toEqual([7, 'Level 7'])
		expect(noiseReduction2DChoices(CameraModel.Vue4K).at(-1)).toEqual([8, 'Auto'])
	})
})

describe('presets per model', () => {
	function fakeInstance() {
		const logged: string[] = []
		const fake = {
			sendCommand: () => {},
			sendInquiry: async () => ({ value: 0x2, state: 'open' }),
			log: (level: string, msg: string) => logged.push(`${level}: ${msg}`),
			panTiltSpeed: () => ({ panSpeed: 0x0c, tiltSpeed: 0x0c }),
			setPanTiltSpeed: () => {},
			increasePanTiltSpeed: () => {},
			decreasePanTiltSpeed: () => {},
		}
		return { fake: fake as unknown as VueInstance, logged }
	}

	test.each(Models)('%s: every button uses an action of that model, with valid options', async (model) => {
		const { fake, logged } = fakeInstance()
		const actions = getActions(fake, model)
		for (const [presetId, preset] of Object.entries(getPresets(model))) {
			if (preset?.type !== 'button' || /^(recall|save)_preset_\d+_preset$/.test(presetId)) continue
			for (const step of preset.steps) {
				for (const action of [...step.down, ...step.up]) {
					const definition = actions[action.actionId as keyof typeof actions]
					expect(definition, `${presetId}: ${action.actionId}`).toBeDefined()
					const event: CompanionActionEvent = {
						id: 't',
						controlId: '1/0/0',
						actionId: action.actionId,
						options: action.options,
						surfaceId: undefined,
					}
					await definition!.callback(event, new MockContext())
					expect(logged, presetId).toEqual([])
				}
			}
		}
	})

	test('tracking buttons only where the 4K may be', () => {
		expect(getPresets(CameraModel.Vue)).not.toHaveProperty('tracking_toggle_preset')
		expect(getPresets(CameraModel.Vue4K)).toHaveProperty('tracking_toggle_preset')
		expect(getPresets(CameraModel.Vue4K)).not.toHaveProperty('tally_red_preset')
		expect(getPresets(CameraModel.Vue)).toHaveProperty('tally_red_preset')
	})
})

describe('model detection', () => {
	test('syntax error: Vue (1080p)', () => {
		expect(modelFromTrackingModeReply(new CameraSyntaxError('syntax error'))).toBe(CameraModel.Vue)
	})

	test('an answer: Vue 4K', () => {
		expect(modelFromTrackingModeReply({ value: 0 })).toBe(CameraModel.Vue4K)
	})

	test('any other error (e.g. no reply): undetermined', () => {
		const error = new Error("The camera didn't reply")
		expect(modelFromTrackingModeReply(error)).toBe(error)
	})
})
