import type { CompanionActionEvent, CompanionOptionValues } from '@companion-module/base'
import { describe, expect, test } from 'vitest'
import { MockContext } from '../__tests__/mock-context.js'
import type { VueInstance } from '../instance.js'
import type { VueActionId } from './actionid.js'
import { getAllActions } from './actions.js'

/** A fake instance whose inquiries all answer with the given parameters. */
function actionsAnswering(answer: Record<string, number> | null) {
	const logged: string[] = []
	const fake = {
		sendInquiry: async () => answer,
		log: (level: string, msg: string) => logged.push(`${level}: ${msg}`),
	}
	return { actions: getAllActions(fake as unknown as VueInstance), logged }
}

async function learn(
	actions: ReturnType<typeof getAllActions>,
	actionId: VueActionId,
	options: CompanionOptionValues = {},
): Promise<CompanionOptionValues | undefined | void> {
	const event: CompanionActionEvent = { id: 't', controlId: '1/0/0', actionId, options, surfaceId: undefined }
	const learnFn = actions[actionId].learn
	if (learnFn === undefined) throw new Error(`${actionId} has no learn`)
	return learnFn(event, new MockContext())
}

describe('learn', () => {
	test('choice action takes a known value', async () => {
		const { actions } = actionsAnswering({ value: 6 })
		expect(await learn(actions, 'wb')).toEqual({ value: 6 })
	})

	test('choice action rejects an unknown value', async () => {
		const { actions, logged } = actionsAnswering({ value: 0x20 })
		expect(await learn(actions, 'wb')).toBeUndefined()
		expect(logged.length).toBe(1)
	})

	test('number action takes the reported value', async () => {
		const { actions } = actionsAnswering({ value: 0x2345 })
		expect(await learn(actions, 'zoomD')).toEqual({ value: 0x2345 })
	})

	test('zoom+focus learns both', async () => {
		const { actions } = actionsAnswering({ value: 0x0100 })
		expect(await learn(actions, 'zoomFocusD')).toEqual({ zoom: 0x0100, focus: 0x0100 })
	})

	test('limit set learns current pan/tilt position', async () => {
		const { actions } = actionsAnswering({ panPosition: 0x0990, tiltPosition: 0x0510 })
		expect(await learn(actions, 'ptLimitSet', { corner: 1, panPosIsText: false, tiltPosIsText: false })).toEqual({
			corner: 1,
			panPosIsText: false,
			tiltPosIsText: false,
			panPosAsNumber: 0x0990,
			tiltPosAsNumber: 0x0510,
		})
	})

	test('failed inquiry learns nothing', async () => {
		const { actions } = actionsAnswering(null)
		expect(await learn(actions, 'brightness')).toBeUndefined()
	})
})
