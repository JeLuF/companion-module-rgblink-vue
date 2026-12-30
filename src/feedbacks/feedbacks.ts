import type {
	CompanionBooleanFeedbackDefinition,
	CompanionFeedbackDefinitions,
	CompanionFeedbackInfo,
} from '@companion-module/base'
import { ValueOptionId } from '../actions/generic.js'
import { type ValueChoices, whiteBalanceModeChoices } from '../actions/model-choices.js'
import { TrackingModeChoices } from '../actions/vue4k.js'
import { ExposureModeValueInquiry } from '../camera/exposure.js'
import { FocusModeValueInquiry } from '../camera/focus.js'
import { type CameraModel, has4KFeatures } from '../camera/model.js'
import type { ValueInquiry } from '../camera/value.js'
import { TrackingModeInquiry } from '../camera/vue4k.js'
import { WhiteBalanceModeInquiry } from '../camera/white-balance.js'
import type { InquiryPoller } from '../poller.js'
import { ModeActiveColor, White } from '../utils/colors.js'

/** The module's feedbacks.  Each one is backed by one polled inquiry. */
export const FeedbackId = {
	TrackingMode: 'trackingMode',
	FocusMode: 'focusMode',
	WhiteBalanceMode: 'whiteBalanceMode',
	ExposureMode: 'exposureMode',
} as const

export type FeedbackId = (typeof FeedbackId)[keyof typeof FeedbackId]

/** The inquiry polled for each feedback. */
export const FeedbackInquiries: Readonly<Record<FeedbackId, ValueInquiry>> = {
	[FeedbackId.TrackingMode]: TrackingModeInquiry,
	[FeedbackId.FocusMode]: FocusModeValueInquiry,
	[FeedbackId.WhiteBalanceMode]: WhiteBalanceModeInquiry,
	[FeedbackId.ExposureMode]: ExposureModeValueInquiry,
}

/** Focus modes `[VISCA value, label]`; one push is a Vue 4K mode. */
function focusModeChoices(model: CameraModel): ValueChoices {
	const modes: ValueChoices = [
		[0x2, 'Auto focus'],
		[0x3, 'Manual focus'],
	]
	return has4KFeatures(model) ? [...modes, [0x4, 'One push focus']] : modes
}

/** Exposure modes `[VISCA value, label]`. */
const ExposureModeChoices: ValueChoices = [
	[0x0, 'Full Auto'],
	[0x3, 'Manual'],
	[0xa, 'Shutter Priority'],
	[0xb, 'Iris Priority'],
	[0xd, 'Bright'],
]

/**
 * The exposure mode VISCA value of each option id of the "Exposure Mode"
 * action, for presets.
 */
export const ExposureModeValueOfOption: Readonly<Record<string, number>> = {
	'0': 0x0,
	'1': 0x3,
	'2': 0xa,
	'3': 0xb,
	'4': 0xd,
}

/** The poller operations feedbacks use. */
export type FeedbackPoller = Pick<InquiryPoller<FeedbackId>, 'value' | 'subscribe' | 'unsubscribe'>

type ModeFeedbackSpec = {
	name: string
	label: string
	description: string
	choices: ValueChoices
}

/**
 * A feedback that is true while the camera reports the mode chosen in its
 * dropdown.  While a feedback of this kind is placed on a button, the module
 * polls the camera for its value.
 */
function modeFeedback(
	poller: FeedbackPoller,
	id: FeedbackId,
	spec: ModeFeedbackSpec,
): CompanionBooleanFeedbackDefinition {
	return {
		type: 'boolean',
		name: spec.name,
		description: spec.description,
		defaultStyle: { bgcolor: ModeActiveColor, color: White },
		options: [
			{
				type: 'dropdown',
				label: spec.label,
				id: ValueOptionId,
				choices: spec.choices.map(([value, label]) => ({ id: value, label })),
				default: spec.choices[0][0],
			},
		],
		callback: ({ options }) => {
			const value = poller.value(id)
			return value !== undefined && value === Number(options[ValueOptionId])
		},
		subscribe: (feedback: CompanionFeedbackInfo) => {
			poller.subscribe(feedback.id, id)
		},
		unsubscribe: (feedback: CompanionFeedbackInfo) => {
			poller.unsubscribe(feedback.id, id)
		},
	}
}

const PollNote = 'The camera is polled for this value only while a feedback of this kind is in use.'

/** The feedbacks offered for a camera model. */
export function getFeedbacks(
	poller: FeedbackPoller,
	model: CameraModel,
): Partial<Record<FeedbackId, CompanionBooleanFeedbackDefinition>> & CompanionFeedbackDefinitions {
	return {
		[FeedbackId.TrackingMode]: has4KFeatures(model)
			? modeFeedback(poller, FeedbackId.TrackingMode, {
					name: 'Auto Tracking Mode (Vue 4K)',
					label: 'Tracking mode',
					description: `Change the button style while the camera is in the chosen auto-tracking mode.  ${PollNote}`,
					choices: TrackingModeChoices,
				})
			: undefined,
		[FeedbackId.FocusMode]: modeFeedback(poller, FeedbackId.FocusMode, {
			name: 'Focus Mode',
			label: 'Focus mode',
			description: `Change the button style while the camera is in the chosen focus mode.  ${PollNote}`,
			choices: focusModeChoices(model),
		}),
		[FeedbackId.WhiteBalanceMode]: modeFeedback(poller, FeedbackId.WhiteBalanceMode, {
			name: 'White Balance Mode',
			label: 'White balance mode',
			description: `Change the button style while the camera is in the chosen white balance mode.  ${PollNote}`,
			choices: whiteBalanceModeChoices(model),
		}),
		[FeedbackId.ExposureMode]: modeFeedback(poller, FeedbackId.ExposureMode, {
			name: 'Exposure Mode',
			label: 'Exposure mode',
			description: `Change the button style while the camera is in the chosen exposure mode.  ${PollNote}`,
			choices: ExposureModeChoices,
		}),
	}
}
