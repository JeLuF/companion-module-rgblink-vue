import {
	AFSensitivity,
	AFSensitivityInquiry,
	AFZone,
	AFZoneInquiry,
	AWBSensitivity,
	AWBSensitivityInquiry,
	FocusOnePushMode,
	Gain,
	LowLightMode,
	PictureEffect,
	PictureEffectInquiry,
	TrackingFigurePosition,
	TrackingFigureSize,
	TrackingLostAction,
	TrackingLostTime,
	TrackingMode,
	TrackingModeInquiry,
	TrackingSensitivity,
} from '../camera/vue4k.js'
import type { VueInstance } from '../instance.js'
import type { ActionDefinitions } from './actionid.js'
import { choiceAction, commandAction, numberAction } from './generic.js'
import type { ValueChoices } from './model-choices.js'

/** Actions that only the Vue 4K documents. */
export const Vue4KActionId = {
	TrackingMode: 'trackingMode',
	TrackingSensitivity: 'trackingSensitivity',
	TrackingFigureSize: 'trackingFigureSize',
	TrackingFigurePosition: 'trackingFigurePosition',
	TrackingLostAction: 'trackingLostAction',
	TrackingLostTime: 'trackingLostTime',
	FocusOnePushMode: 'focusOnePushMode',
	AFSensitivity: 'afSensitivity',
	AFZone: 'afZone',
	AWBSensitivity: 'awbSensitivity',
	GainReset: 'gainR',
	GainUp: 'gainU',
	GainDown: 'gainD',
	SetGain: 'gainS',
	LowLightMode: 'lowLight',
	PictureEffect: 'pictureEffect',
} as const

export type Vue4KActionId = (typeof Vue4KActionId)[keyof typeof Vue4KActionId]

const Only4K = 'Vue 4K only.'

export const TrackingModeChoices: ValueChoices = [
	[0, 'Off'],
	[1, 'Real-time tracking'],
	[2, 'Stage tracking'],
	[3, 'Area tracking'],
	[4, 'Intelligent framing'],
]

export const TrackingSensitivityChoices: ValueChoices = [
	[0, 'High'],
	[1, 'Medium'],
	[2, 'Low'],
]

export const TrackingLostActionChoices: ValueChoices = [
	[0, 'Go home'],
	[1, 'Go to preset 0'],
	[2, 'Stay at last position'],
]

export const AFSensitivityChoices: ValueChoices = [
	[1, 'High'],
	[2, 'Normal'],
	[3, 'Low'],
]

export const AWBSensitivityChoices: ValueChoices = [
	[0, 'Low'],
	[1, 'Normal'],
	[2, 'High'],
]

/** Low-light mode: note that on is 1 and off is 0 here, unlike most on/off commands. */
const LowLightChoices: ValueChoices = [
	[1, 'On'],
	[0, 'Off'],
]

export const PictureEffectChoices: ValueChoices = [
	[0, 'Off'],
	[4, 'Black & white'],
]

export function vue4kActions(instance: VueInstance): ActionDefinitions<Vue4KActionId> {
	return {
		[Vue4KActionId.TrackingMode]: choiceAction(instance, {
			name: 'Auto Tracking Mode',
			label: 'Mode',
			choices: TrackingModeChoices,
			default: 1,
			command: TrackingMode,
			inquiry: TrackingModeInquiry,
			description: Only4K,
		}),
		[Vue4KActionId.TrackingSensitivity]: choiceAction(instance, {
			name: 'Auto Tracking Sensitivity',
			label: 'Sensitivity',
			choices: TrackingSensitivityChoices,
			default: 1,
			command: TrackingSensitivity.command,
			inquiry: TrackingSensitivity.inquiry,
			description: Only4K,
		}),
		[Vue4KActionId.TrackingFigureSize]: choiceAction(instance, {
			name: 'Auto Tracking Figure Size',
			label: 'Figure size',
			choices: [
				[0, 'Half body'],
				[1, 'Close-up'],
				[2, 'Full body'],
				[3, 'Custom'],
			],
			default: 0,
			command: TrackingFigureSize.command,
			inquiry: TrackingFigureSize.inquiry,
			description: Only4K,
		}),
		[Vue4KActionId.TrackingFigurePosition]: choiceAction(instance, {
			name: 'Auto Tracking Custom Figure Position',
			label: 'Position',
			choices: [
				[0, 'Left'],
				[1, 'Center'],
				[2, 'Right'],
			],
			default: 1,
			command: TrackingFigurePosition.command,
			inquiry: TrackingFigurePosition.inquiry,
			description: `${Only4K} The manual calls this "Figure size custom level".`,
		}),
		[Vue4KActionId.TrackingLostAction]: choiceAction(instance, {
			name: 'Auto Tracking: When Target Is Lost',
			label: 'Action',
			choices: TrackingLostActionChoices,
			default: 0,
			command: TrackingLostAction.command,
			inquiry: TrackingLostAction.inquiry,
			description: Only4K,
		}),
		[Vue4KActionId.TrackingLostTime]: numberAction(instance, {
			name: 'Auto Tracking: Target Lost Time',
			label: 'Time',
			min: 0,
			max: 0x3c,
			default: 5,
			command: TrackingLostTime.command,
			inquiry: TrackingLostTime.inquiry,
			tooltip: '0 – 60 (the manual gives no unit; probably seconds)',
			description: Only4K,
		}),
		[Vue4KActionId.FocusOnePushMode]: commandAction(instance, 'Focus Mode: One Push AF', FocusOnePushMode, Only4K),
		[Vue4KActionId.AFSensitivity]: choiceAction(instance, {
			name: 'Autofocus Sensitivity',
			label: 'Sensitivity',
			choices: AFSensitivityChoices,
			default: 2,
			command: AFSensitivity,
			inquiry: AFSensitivityInquiry,
			description: Only4K,
		}),
		[Vue4KActionId.AFZone]: choiceAction(instance, {
			name: 'Autofocus Zone',
			label: 'Zone',
			choices: [
				[0, 'Front'],
				[1, 'Beting (as in the manual)'],
				[2, 'Meeting'],
				[3, 'Education'],
				[4, 'Moving'],
				[5, 'Middle'],
			],
			default: 5,
			command: AFZone,
			inquiry: AFZoneInquiry,
			description: Only4K,
		}),
		[Vue4KActionId.AWBSensitivity]: choiceAction(instance, {
			name: 'Auto White Balance Sensitivity',
			label: 'Sensitivity',
			choices: AWBSensitivityChoices,
			default: 1,
			command: AWBSensitivity,
			inquiry: AWBSensitivityInquiry,
			description: Only4K,
		}),
		[Vue4KActionId.GainReset]: commandAction(instance, 'Gain Reset', Gain.reset, Only4K),
		[Vue4KActionId.GainUp]: commandAction(instance, 'Gain Up', Gain.up, Only4K),
		[Vue4KActionId.GainDown]: commandAction(instance, 'Gain Down', Gain.down, Only4K),
		[Vue4KActionId.SetGain]: numberAction(instance, {
			name: 'Set Gain',
			label: 'Gain',
			min: 0,
			max: 14,
			default: 0,
			command: Gain.direct,
			tooltip: '0 – 14',
			description: `${Only4K} Probably only effective in Manual exposure mode.`,
		}),
		[Vue4KActionId.LowLightMode]: choiceAction(instance, {
			name: 'Low-Light Mode',
			label: 'Low-light mode',
			choices: LowLightChoices,
			default: 1,
			command: LowLightMode,
			description: Only4K,
		}),
		[Vue4KActionId.PictureEffect]: choiceAction(instance, {
			name: 'Picture Effect',
			label: 'Effect',
			choices: PictureEffectChoices,
			default: 4,
			command: PictureEffect,
			inquiry: PictureEffectInquiry,
			description: Only4K,
		}),
	}
}
