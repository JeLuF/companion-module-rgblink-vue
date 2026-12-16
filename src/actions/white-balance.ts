import {
	BlueGainDirect,
	BlueGainDown,
	BlueGainInquiry,
	BlueGainReset,
	BlueGainUp,
	RedGainDirect,
	RedGainDown,
	RedGainInquiry,
	RedGainReset,
	RedGainUp,
	WhiteBalanceMode,
	WhiteBalanceModeInquiry,
	WhiteBalanceModeValue,
	WhiteBalanceOnePushTrigger,
} from '../camera/white-balance.js'
import type { VueInstance } from '../instance.js'
import type { ActionDefinitions } from './actionid.js'
import { choiceAction, commandAction, numberAction } from './generic.js'

export const WhiteBalanceActionId = {
	SelectWhiteBalance: 'wb',
	WhiteBalanceOnePushTrigger: 'wbOPT',
	RedGainReset: 'rGainReset',
	RedGainUp: 'rGainU',
	RedGainDown: 'rGainD',
	RedGainSet: 'rGainS',
	BlueGainReset: 'bGainReset',
	BlueGainUp: 'bGainU',
	BlueGainDown: 'bGainD',
	BlueGainSet: 'bGainS',
} as const

export type WhiteBalanceActionId = (typeof WhiteBalanceActionId)[keyof typeof WhiteBalanceActionId]

export const WhiteBalanceModeChoices: readonly (readonly [number, string])[] = [
	[WhiteBalanceModeValue.Auto, 'Auto'],
	[WhiteBalanceModeValue.K3000, '3000K'],
	[WhiteBalanceModeValue.K4000, '4000K'],
	[WhiteBalanceModeValue.K5000, '5000K'],
	[WhiteBalanceModeValue.K6500, '6500K'],
	[WhiteBalanceModeValue.OnePush, 'One Push'],
	[WhiteBalanceModeValue.Manual, 'Manual'],
]

const ManualOnly = 'Only effective in manual white balance mode.'

export function whiteBalanceActions(instance: VueInstance): ActionDefinitions<WhiteBalanceActionId> {
	return {
		[WhiteBalanceActionId.SelectWhiteBalance]: choiceAction(instance, {
			name: 'White Balance Mode',
			label: 'Mode',
			choices: WhiteBalanceModeChoices,
			default: WhiteBalanceModeValue.Auto,
			command: WhiteBalanceMode,
			inquiry: WhiteBalanceModeInquiry,
		}),
		[WhiteBalanceActionId.WhiteBalanceOnePushTrigger]: commandAction(
			instance,
			'White Balance One Push Trigger',
			WhiteBalanceOnePushTrigger,
			'Only effective in One Push white balance mode.',
		),
		[WhiteBalanceActionId.RedGainReset]: commandAction(instance, 'Red Gain Reset', RedGainReset, ManualOnly),
		[WhiteBalanceActionId.RedGainUp]: commandAction(instance, 'Red Gain Up', RedGainUp, ManualOnly),
		[WhiteBalanceActionId.RedGainDown]: commandAction(instance, 'Red Gain Down', RedGainDown, ManualOnly),
		[WhiteBalanceActionId.RedGainSet]: numberAction(instance, {
			name: 'Set Red Gain',
			label: 'Red gain',
			min: 0x00,
			max: 0xff,
			default: 0x80,
			command: RedGainDirect,
			inquiry: RedGainInquiry,
			description: ManualOnly,
		}),
		[WhiteBalanceActionId.BlueGainReset]: commandAction(instance, 'Blue Gain Reset', BlueGainReset, ManualOnly),
		[WhiteBalanceActionId.BlueGainUp]: commandAction(instance, 'Blue Gain Up', BlueGainUp, ManualOnly),
		[WhiteBalanceActionId.BlueGainDown]: commandAction(instance, 'Blue Gain Down', BlueGainDown, ManualOnly),
		[WhiteBalanceActionId.BlueGainSet]: numberAction(instance, {
			name: 'Set Blue Gain',
			label: 'Blue gain',
			min: 0x00,
			max: 0xff,
			default: 0x80,
			command: BlueGainDirect,
			inquiry: BlueGainInquiry,
			description: ManualOnly,
		}),
	}
}
