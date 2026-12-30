import type { CompanionPresetDefinitions } from '@companion-module/base'
import { ExposureActionId, ExposureModeId } from '../actions/exposure.js'
import { ValueOptionId } from '../actions/generic.js'
import type { VueActionId } from '../actions/actionid.js'
import { ExposureModeValueOfOption, FeedbackId } from '../feedbacks/feedbacks.js'
import { act, button, steppedButton } from './builders.js'

const Category = 'Exposure'

/** Exposure modes: `[option id, label, button text]`. */
const ExposureModes = [
	['0', 'Full Auto', 'FULL AUTO'],
	['1', 'Manual', 'MANUAL'],
	['2', 'Shutter Priority', 'SHUTTER PRI'],
	['3', 'Iris Priority', 'IRIS PRI'],
	['4', 'Bright', 'BRIGHT'],
] as const

/** Up / Down / Reset presets of one adjustable exposure value. */
function upDownResetPresets(
	key: string,
	name: string,
	text: string,
	ids: { up: VueActionId; down: VueActionId; reset: VueActionId },
): CompanionPresetDefinitions {
	return {
		[`${key}_up_preset`]: button({ category: Category, name: `${name} Up`, text: `${text}\\nUP` }, [act(ids.up)]),
		[`${key}_down_preset`]: button({ category: Category, name: `${name} Down`, text: `${text}\\nDOWN` }, [
			act(ids.down),
		]),
		[`${key}_reset_preset`]: button({ category: Category, name: `${name} Reset`, text: `${text}\\nRESET` }, [
			act(ids.reset),
		]),
	}
}

export function exposurePresets(): CompanionPresetDefinitions {
	return {
		exposure_mode_preset: steppedButton(
			{
				category: Category,
				name: 'Exposure Mode Auto/Manual (toggle)',
				text: 'EXP MODE\\nAUTO/MAN',
				// Highlighted while the exposure mode is manual.
				feedback: { id: FeedbackId.ExposureMode, value: ExposureModeValueOfOption['1'] },
			},
			[
				{ down: [act(ExposureActionId.SelectExposureMode, { [ExposureModeId]: '0' })] },
				{ down: [act(ExposureActionId.SelectExposureMode, { [ExposureModeId]: '1' })] },
			],
		),

		...Object.fromEntries(
			ExposureModes.map(([id, label, text]) => [
				`exposure_mode_${id}_preset`,
				button(
					{
						category: Category,
						name: `Exposure Mode: ${label}`,
						text: `EXP MODE\\n${text}`,
						feedback: { id: FeedbackId.ExposureMode, value: ExposureModeValueOfOption[id] },
					},
					[act(ExposureActionId.SelectExposureMode, { [ExposureModeId]: id })],
				),
			]),
		),

		iris_up_preset: button({ category: Category, name: 'Iris Up', text: 'IRIS\\nUP' }, [act(ExposureActionId.IrisUp)]),
		iris_down_preset: button({ category: Category, name: 'Iris Down', text: 'IRIS\\nDOWN' }, [
			act(ExposureActionId.IrisDown),
		]),
		shutter_up_preset: button({ category: Category, name: 'Shutter Up', text: 'SHUTTER\\nUP' }, [
			act(ExposureActionId.ShutterUp),
		]),
		shutter_down_preset: button({ category: Category, name: 'Shutter Down', text: 'SHUTTER\\nDOWN' }, [
			act(ExposureActionId.ShutterDown),
		]),

		...upDownResetPresets('bright', 'Bright', 'BRIGHT', {
			up: ExposureActionId.BrightUp,
			down: ExposureActionId.BrightDown,
			reset: ExposureActionId.BrightReset,
		}),

		exposure_compensation_on_preset: button(
			{ category: Category, name: 'Exposure Compensation On', text: 'EXP COMP\\nON' },
			[act(ExposureActionId.ExposureCompensationOnOff, { [ValueOptionId]: 0x2 })],
		),
		exposure_compensation_off_preset: button(
			{ category: Category, name: 'Exposure Compensation Off', text: 'EXP COMP\\nOFF' },
			[act(ExposureActionId.ExposureCompensationOnOff, { [ValueOptionId]: 0x3 })],
		),
		exposure_compensation_toggle_preset: steppedButton(
			{ category: Category, name: 'Exposure Compensation On/Off (toggle)', text: 'EXP COMP\\nON/OFF' },
			[
				{ down: [act(ExposureActionId.ExposureCompensationOnOff, { [ValueOptionId]: 0x2 })] },
				{ down: [act(ExposureActionId.ExposureCompensationOnOff, { [ValueOptionId]: 0x3 })] },
			],
		),
		...upDownResetPresets('exposure_compensation', 'Exposure Compensation', 'EXP COMP', {
			up: ExposureActionId.ExposureCompensationUp,
			down: ExposureActionId.ExposureCompensationDown,
			reset: ExposureActionId.ExposureCompensationReset,
		}),

		...upDownResetPresets('wdr', 'WDR Strength', 'WDR', {
			up: ExposureActionId.WDRStrengthUp,
			down: ExposureActionId.WDRStrengthDown,
			reset: ExposureActionId.WDRStrengthReset,
		}),

		flicker_off_preset: button({ category: Category, name: 'Anti-Flicker Off', text: 'FLICKER\\nOFF' }, [
			act(ExposureActionId.Flicker, { [ValueOptionId]: 0x0 }),
		]),
		flicker_50_preset: button({ category: Category, name: 'Anti-Flicker 50 Hz', text: 'FLICKER\\n50 HZ' }, [
			act(ExposureActionId.Flicker, { [ValueOptionId]: 0x1 }),
		]),
		flicker_60_preset: button({ category: Category, name: 'Anti-Flicker 60 Hz', text: 'FLICKER\\n60 HZ' }, [
			act(ExposureActionId.Flicker, { [ValueOptionId]: 0x2 }),
		]),
	}
}
