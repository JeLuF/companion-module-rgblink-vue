import type { CompanionActionEvent } from '@companion-module/base'
import { describe, expect, test } from 'vitest'
import { MockContext } from '../__tests__/mock-context.js'
import type { VueActionId } from '../actions/actionid.js'
import { getAllActions } from '../actions/actions.js'
import type { VueInstance } from '../instance.js'
import { prettyBytes } from '../utils/pretty.js'
import type { Command } from '../visca/command.js'
import { CameraModel } from '../camera/model.js'
import { getPresets } from './presets.js'

/** Actions that legitimately send no bytes. */
const SendsNothing = new Set<string>(['ptSpeedSet', 'ptSpeedU', 'ptSpeedD'])

function recordingActions() {
	const sent: string[] = []
	const logged: string[] = []
	const fake = {
		sendCommand: (command: Command<any>, params?: object) => sent.push(prettyBytes(command.toBytes(params as any))),
		// Answers OSD ("menu open") and value inquiries alike.
		sendInquiry: async () => ({ value: 0x2, state: 'open' }),
		log: (level: string, msg: string) => logged.push(`${level}: ${msg}`),
		panTiltSpeed: () => ({ panSpeed: 0x0c, tiltSpeed: 0x0c }),
		setPanTiltSpeed: () => {},
		increasePanTiltSpeed: () => {},
		decreasePanTiltSpeed: () => {},
	}
	return { actions: getAllActions(fake as unknown as VueInstance), sent, logged }
}

const ButtonPresets = Object.entries(getPresets(CameraModel.Unknown)).flatMap(([id, preset]) =>
	preset?.type === 'button' ? [[id, preset] as const] : [],
)

describe('button presets', () => {
	test('there are plenty', () => {
		expect(ButtonPresets.length).toBeGreaterThan(550)
	})

	test('names are unique', () => {
		const names = ButtonPresets.map(([, p]) => p.name)
		expect(names.filter((n, i) => names.indexOf(n) !== i)).toEqual([])
	})

	test.each(ButtonPresets.filter(([id]) => !/^(recall|save)_preset_\d+_preset$/.test(id)))(
		'%s runs without errors',
		async (_id, preset) => {
			const { actions, sent, logged } = recordingActions()
			for (const step of preset.steps) {
				for (const action of [...step.down, ...step.up]) {
					const actionId = action.actionId as VueActionId
					expect(actions).toHaveProperty(actionId)
					const before = sent.length
					const event: CompanionActionEvent = {
						id: 't',
						controlId: '1/0/0',
						actionId,
						options: action.options,
						surfaceId: undefined,
					}
					await actions[actionId].callback(event, new MockContext())
					expect(logged).toEqual([])
					if (!SendsNothing.has(actionId)) {
						expect(sent.length).toBe(before + 1)
					}
				}
			}
		},
	)
})
