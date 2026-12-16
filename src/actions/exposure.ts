import type { CompanionActionEvent } from '@companion-module/base'
import type { ActionDefinitions } from './actionid.js'
import {
	Backlight,
	BacklightInquiry,
	Bright,
	ExposureCompensation,
	ExposureCompensationOnOff,
	ExposureCompensationOnOffInquiry,
	ExposureMode,
	ExposureModeInquiry,
	Flicker,
	FlickerInquiry,
	GainLimit,
	GainLimitInquiry,
	Iris,
	Shutter,
	WDRStrength,
} from '../camera/exposure.js'
import type { VueInstance } from '../instance.js'
import { optionConversions } from './option-conversion.js'
import { choiceAction, commandAction, numberAction, OnOffChoices } from './generic.js'

export const ExposureActionId = {
	SelectExposureMode: 'expM',
	ShutterReset: 'shutR',
	ShutterUp: 'shutU',
	ShutterDown: 'shutD',
	SetShutter: 'shutS',
	IrisReset: 'irisR',
	IrisUp: 'irisU',
	IrisDown: 'irisD',
	SetIris: 'irisS',
	GainLimit: 'gainLimit',
	BrightReset: 'brightR',
	BrightUp: 'brightU',
	BrightDown: 'brightD',
	SetBright: 'brightS',
	ExposureCompensationOnOff: 'expCompOnOff',
	ExposureCompensationReset: 'expCompR',
	ExposureCompensationUp: 'expCompU',
	ExposureCompensationDown: 'expCompD',
	SetExposureCompensation: 'expCompS',
	Backlight: 'backlight',
	WDRStrengthReset: 'wdrR',
	WDRStrengthUp: 'wdrU',
	WDRStrengthDown: 'wdrD',
	SetWDRStrength: 'wdrS',
	Flicker: 'flicker',
} as const

export type ExposureActionId = (typeof ExposureActionId)[keyof typeof ExposureActionId]

export const ExposureModeId = 'val'

const [getExposureMode, exposureModeToOption] = optionConversions<ExposureMode, typeof ExposureModeId>(
	ExposureModeId,
	[
		['0', 'full-auto'],
		['1', 'manual'],
		['2', 'shutter-priority'],
		['3', 'iris-priority'],
		['4', 'bright-mode-manual'],
	],
	'full-auto',
	'0',
	String,
)

const DirectTooltip = 'Raw VISCA position (the manual gives no range). Use "Learn" to read the current value.'

export function exposureActions(instance: VueInstance): ActionDefinitions<ExposureActionId> {
	return {
		[ExposureActionId.SelectExposureMode]: {
			name: 'Exposure Mode',
			options: [
				{
					type: 'dropdown',
					label: 'Mode setting',
					id: ExposureModeId,
					choices: [
						{ id: '0', label: 'Full Auto' },
						{ id: '1', label: 'Manual' },
						{ id: '2', label: 'Shutter Pri' },
						{ id: '3', label: 'Iris Pri' },
						{ id: '4', label: 'Bright' },
					],
					default: '0',
				},
			],
			callback: async ({ options }) => {
				const mode = getExposureMode(options)
				instance.sendCommand(ExposureMode, { mode })
			},
			learn: async (_event: CompanionActionEvent) => {
				const opts = await instance.sendInquiry(ExposureModeInquiry)
				if (opts === null) {
					return undefined
				}
				return { [ExposureModeId]: exposureModeToOption(opts.mode) }
			},
		},
		[ExposureActionId.ShutterReset]: commandAction(instance, 'Shutter Reset', Shutter.reset),
		[ExposureActionId.ShutterUp]: commandAction(instance, 'Shutter Up', Shutter.up),
		[ExposureActionId.ShutterDown]: commandAction(instance, 'Shutter Down', Shutter.down),
		[ExposureActionId.SetShutter]: numberAction(instance, {
			name: 'Set Shutter',
			label: 'Shutter position',
			min: 0x00,
			max: 0xff,
			default: 0x00,
			command: Shutter.direct,
			inquiry: Shutter.inquiry,
			tooltip: DirectTooltip,
			description: 'Effective in Manual or Shutter Priority exposure mode.',
		}),
		[ExposureActionId.IrisReset]: commandAction(instance, 'Iris Reset', Iris.reset),
		[ExposureActionId.IrisUp]: commandAction(instance, 'Iris Up', Iris.up),
		[ExposureActionId.IrisDown]: commandAction(instance, 'Iris Down', Iris.down),
		[ExposureActionId.SetIris]: numberAction(instance, {
			name: 'Set Iris',
			label: 'Iris position',
			min: 0x00,
			max: 0xff,
			default: 0x00,
			command: Iris.direct,
			inquiry: Iris.inquiry,
			tooltip: DirectTooltip,
			description: 'Effective in Manual or Iris Priority exposure mode.',
		}),
		[ExposureActionId.GainLimit]: numberAction(instance, {
			name: 'Gain Limit',
			label: 'Gain limit',
			min: 0x0,
			max: 0xf,
			default: 0x0,
			command: GainLimit,
			inquiry: GainLimitInquiry,
			tooltip: '0 – 15 (range not documented). Use "Learn" to read the current value.',
		}),
		[ExposureActionId.BrightReset]: commandAction(instance, 'Bright Reset', Bright.reset),
		[ExposureActionId.BrightUp]: commandAction(instance, 'Bright Up', Bright.up),
		[ExposureActionId.BrightDown]: commandAction(instance, 'Bright Down', Bright.down),
		[ExposureActionId.SetBright]: numberAction(instance, {
			name: 'Set Bright',
			label: 'Bright position',
			min: 0x00,
			max: 0xff,
			default: 0x00,
			command: Bright.direct,
			inquiry: Bright.inquiry,
			tooltip: DirectTooltip,
			description: 'Effective in Bright exposure mode.',
		}),
		[ExposureActionId.ExposureCompensationOnOff]: choiceAction(instance, {
			name: 'Exposure Compensation On/Off',
			label: 'Exposure compensation',
			choices: OnOffChoices,
			default: 0x2,
			command: ExposureCompensationOnOff,
			inquiry: ExposureCompensationOnOffInquiry,
		}),
		[ExposureActionId.ExposureCompensationReset]: commandAction(
			instance,
			'Exposure Compensation Reset',
			ExposureCompensation.reset,
		),
		[ExposureActionId.ExposureCompensationUp]: commandAction(
			instance,
			'Exposure Compensation Up',
			ExposureCompensation.up,
		),
		[ExposureActionId.ExposureCompensationDown]: commandAction(
			instance,
			'Exposure Compensation Down',
			ExposureCompensation.down,
		),
		[ExposureActionId.SetExposureCompensation]: numberAction(instance, {
			name: 'Set Exposure Compensation',
			label: 'Exposure compensation position',
			min: 0x00,
			max: 0xff,
			default: 0x00,
			command: ExposureCompensation.direct,
			inquiry: ExposureCompensation.inquiry,
			tooltip: DirectTooltip,
			description: 'Exposure compensation must be switched on.',
		}),
		[ExposureActionId.Backlight]: choiceAction(instance, {
			name: 'Backlight Compensation',
			label: 'Backlight compensation',
			choices: OnOffChoices,
			default: 0x2,
			command: Backlight,
			inquiry: BacklightInquiry,
		}),
		[ExposureActionId.WDRStrengthReset]: commandAction(instance, 'WDR Strength Reset', WDRStrength.reset),
		[ExposureActionId.WDRStrengthUp]: commandAction(instance, 'WDR Strength Up', WDRStrength.up),
		[ExposureActionId.WDRStrengthDown]: commandAction(instance, 'WDR Strength Down', WDRStrength.down),
		[ExposureActionId.SetWDRStrength]: numberAction(instance, {
			name: 'Set WDR Strength',
			label: 'WDR level',
			min: 0x0,
			max: 0xf,
			default: 0x0,
			command: WDRStrength.direct,
			inquiry: WDRStrength.inquiry,
			tooltip: '0 – 15 (range not documented). Use "Learn" to read the current value.',
		}),
		[ExposureActionId.Flicker]: choiceAction(instance, {
			name: 'Anti-Flicker',
			label: 'Flicker',
			choices: [
				[0x0, 'Off'],
				[0x1, '50 Hz'],
				[0x2, '60 Hz'],
			],
			default: 0x1,
			command: Flicker,
			inquiry: FlickerInquiry,
		}),
	}
}
