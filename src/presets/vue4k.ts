import type { CompanionPresetDefinitions } from '@companion-module/base'
import { ValueOptionId } from '../actions/generic.js'
import type { ValueChoices } from '../actions/model-choices.js'
import {
	AFSensitivityChoices,
	AWBSensitivityChoices,
	PictureEffectChoices,
	TrackingLostActionChoices,
	TrackingModeChoices,
	TrackingSensitivityChoices,
	Vue4KActionId,
} from '../actions/vue4k.js'
import { FeedbackId } from '../feedbacks/feedbacks.js'
import { act, button, steppedButton } from './builders.js'

/** One button per choice of a 4K-only action. */
function choiceButtons(
	category: string,
	key: string,
	name: string,
	text: string,
	actionId: Vue4KActionId,
	choices: ValueChoices,
	feedbackId?: FeedbackId,
): CompanionPresetDefinitions {
	return Object.fromEntries(
		choices.map(([value, label]) => [
			`${key}_${value}_preset`,
			button(
				{
					category,
					name: `${name}: ${label}`,
					text: `${text}\\n${label.toUpperCase()}`,
					size: 'auto',
					feedback: feedbackId === undefined ? undefined : { id: feedbackId, value },
				},
				[act(actionId, { [ValueOptionId]: value })],
			),
		]),
	)
}

/** Buttons for features only the Vue 4K has. */
export function vue4kPresets(): CompanionPresetDefinitions {
	const Tracking = 'Auto tracking'
	return {
		...choiceButtons(
			Tracking,
			'tracking_mode',
			'Tracking Mode',
			'TRACKING',
			Vue4KActionId.TrackingMode,
			TrackingModeChoices,
			FeedbackId.TrackingMode,
		),
		tracking_toggle_preset: steppedButton(
			{
				category: Tracking,
				name: 'Tracking On (real-time) / Off (toggle)',
				text: 'TRACKING\\nON/OFF',
				// Highlighted while tracking is on, in any mode.
				feedback: { id: FeedbackId.TrackingMode, value: 0, isInverted: true },
			},
			[
				{ down: [act(Vue4KActionId.TrackingMode, { [ValueOptionId]: 1 })] },
				{ down: [act(Vue4KActionId.TrackingMode, { [ValueOptionId]: 0 })] },
			],
		),
		...choiceButtons(
			Tracking,
			'tracking_sensitivity',
			'Tracking Sensitivity',
			'TRACK SENS',
			Vue4KActionId.TrackingSensitivity,
			TrackingSensitivityChoices,
		),
		...choiceButtons(
			Tracking,
			'tracking_lost',
			'Tracking: When Target Is Lost',
			'TARGET LOST',
			Vue4KActionId.TrackingLostAction,
			TrackingLostActionChoices,
		),

		focus_one_push_mode_preset: button(
			{
				category: 'Lens',
				name: 'Focus Mode: One Push AF',
				text: 'FOCUS\\nONE PUSH',
				feedback: { id: FeedbackId.FocusMode, value: 0x4 },
			},
			[act(Vue4KActionId.FocusOnePushMode)],
		),
		...choiceButtons(
			'Lens',
			'af_sensitivity',
			'Autofocus Sensitivity',
			'AF SENS',
			Vue4KActionId.AFSensitivity,
			AFSensitivityChoices,
		),

		...choiceButtons(
			'White balance',
			'awb_sensitivity',
			'Auto White Balance Sensitivity',
			'AWB SENS',
			Vue4KActionId.AWBSensitivity,
			AWBSensitivityChoices,
		),

		gain_up_preset: button({ category: 'Exposure', name: 'Gain Up', text: 'GAIN\\nUP' }, [act(Vue4KActionId.GainUp)]),
		gain_down_preset: button({ category: 'Exposure', name: 'Gain Down', text: 'GAIN\\nDOWN' }, [
			act(Vue4KActionId.GainDown),
		]),
		gain_reset_preset: button({ category: 'Exposure', name: 'Gain Reset', text: 'GAIN\\nRESET' }, [
			act(Vue4KActionId.GainReset),
		]),
		low_light_toggle_preset: steppedButton(
			{ category: 'Exposure', name: 'Low-Light Mode On/Off (toggle)', text: 'LOW LIGHT\\nON/OFF' },
			[
				{ down: [act(Vue4KActionId.LowLightMode, { [ValueOptionId]: 1 })] },
				{ down: [act(Vue4KActionId.LowLightMode, { [ValueOptionId]: 0 })] },
			],
		),

		...choiceButtons(
			'Image',
			'picture_effect',
			'Picture Effect',
			'EFFECT',
			Vue4KActionId.PictureEffect,
			PictureEffectChoices,
		),
	}
}
