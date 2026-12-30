import type {
	CompanionBooleanFeedbackDefinition,
	CompanionFeedbackContext,
	CompanionFeedbackInfo,
} from '@companion-module/base'
import { describe, expect, test } from 'vitest'
import { ValueOptionId } from '../actions/generic.js'
import { CameraModel } from '../camera/model.js'
import { getPresets } from '../presets/presets.js'
import { type FeedbackId, FeedbackId as Ids, type FeedbackPoller, getFeedbacks } from './feedbacks.js'

const Models = [CameraModel.Vue, CameraModel.Vue4K, CameraModel.Unknown] as const

/** A poller recording subscriptions and returning set values. */
class FakePoller implements FeedbackPoller {
	readonly values = new Map<FeedbackId, number>()
	readonly subscriptions = new Map<string, FeedbackId>()

	value(key: FeedbackId): number | undefined {
		return this.values.get(key)
	}
	subscribe(subscriber: string, key: FeedbackId): void {
		this.subscriptions.set(subscriber, key)
	}
	unsubscribe(subscriber: string, key: FeedbackId): void {
		expect(this.subscriptions.get(subscriber)).toBe(key)
		this.subscriptions.delete(subscriber)
	}
}

const context = {} as CompanionFeedbackContext

function info(id: string, feedbackId: FeedbackId, value: number): CompanionFeedbackInfo {
	return { type: 'boolean', id, controlId: 'bank:1', feedbackId, options: { [ValueOptionId]: value } }
}

function defined(poller: FeedbackPoller, model: CameraModel): Map<string, CompanionBooleanFeedbackDefinition> {
	return new Map(
		Object.entries(getFeedbacks(poller, model)).filter(
			(entry): entry is [string, CompanionBooleanFeedbackDefinition] => entry[1] !== undefined,
		),
	)
}

function choiceValues(def: CompanionBooleanFeedbackDefinition): unknown[] {
	const option = def.options[0]
	if (option.type !== 'dropdown') throw new Error('expected a dropdown')
	return option.choices.map((c) => c.id)
}

describe('feedbacks per model', () => {
	test('tracking mode only where the Vue 4K is possible', () => {
		const poller = new FakePoller()
		expect(defined(poller, CameraModel.Vue).has(Ids.TrackingMode)).toBe(false)
		expect(defined(poller, CameraModel.Vue4K).has(Ids.TrackingMode)).toBe(true)
		expect(defined(poller, CameraModel.Unknown).has(Ids.TrackingMode)).toBe(true)
	})

	test('focus, white balance and exposure mode for every model', () => {
		for (const model of Models) {
			const ids = defined(new FakePoller(), model)
			for (const id of [Ids.FocusMode, Ids.WhiteBalanceMode, Ids.ExposureMode]) {
				expect(ids.has(id), `${model} ${id}`).toBe(true)
			}
		}
	})

	test('one push focus is a Vue 4K mode', () => {
		const vue = defined(new FakePoller(), CameraModel.Vue).get(Ids.FocusMode)!
		const vue4k = defined(new FakePoller(), CameraModel.Vue4K).get(Ids.FocusMode)!
		expect(choiceValues(vue)).toEqual([2, 3])
		expect(choiceValues(vue4k)).toEqual([2, 3, 4])
	})

	test('white balance choices follow the model', () => {
		expect(choiceValues(defined(new FakePoller(), CameraModel.Vue).get(Ids.WhiteBalanceMode)!).length).toBe(7)
		expect(choiceValues(defined(new FakePoller(), CameraModel.Vue4K).get(Ids.WhiteBalanceMode)!).length).toBe(51)
	})

	test('every option has a valid default', () => {
		for (const model of Models) {
			for (const def of defined(new FakePoller(), model).values()) {
				const option = def.options[0]
				if (option.type !== 'dropdown') throw new Error('expected a dropdown')
				expect(choiceValues(def)).toContain(option.default)
			}
		}
	})
})

describe('feedback callbacks', () => {
	test('true only while the polled value equals the chosen mode', async () => {
		const poller = new FakePoller()
		const wb = defined(poller, CameraModel.Vue4K).get(Ids.WhiteBalanceMode)!

		expect(await wb.callback(info('f1', Ids.WhiteBalanceMode, 0x27), context)).toBe(false) // unknown yet
		poller.values.set(Ids.WhiteBalanceMode, 0x27)
		expect(await wb.callback(info('f1', Ids.WhiteBalanceMode, 0x27), context)).toBe(true)
		expect(await wb.callback(info('f1', Ids.WhiteBalanceMode, 0x00), context)).toBe(false)
	})

	test('subscribe and unsubscribe drive the poller', async () => {
		const poller = new FakePoller()
		const defs = defined(poller, CameraModel.Unknown)
		for (const [id, def] of defs) {
			await def.subscribe!(info(`fb-${id}`, id as FeedbackId, 0), context)
		}
		expect([...poller.subscriptions.values()].sort()).toEqual([...defs.keys()].sort())

		for (const [id, def] of defs) {
			await def.unsubscribe!(info(`fb-${id}`, id as FeedbackId, 0), context)
		}
		expect(poller.subscriptions.size).toBe(0)
	})
})

describe('presets with feedbacks', () => {
	test('each preset feedback is defined for the model and uses one of its choices', () => {
		for (const model of Models) {
			const defs = defined(new FakePoller(), model)
			let count = 0
			for (const preset of Object.values(getPresets(model))) {
				if (preset?.type !== 'button') continue
				for (const fb of preset.feedbacks) {
					count++
					const def = defs.get(fb.feedbackId)
					expect(def, `${model}: ${preset.name}`).toBeDefined()
					expect(choiceValues(def!), `${model}: ${preset.name}`).toContain(fb.options[ValueOptionId])
				}
			}
			expect(count, model).toBeGreaterThan(5)
		}
	})
})
