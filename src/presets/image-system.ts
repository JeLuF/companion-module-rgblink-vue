import type { CompanionButtonPresetDefinition, CompanionPresetDefinitions } from '@companion-module/base'
import { ExposureActionId } from '../actions/exposure.js'
import { ValueOptionId } from '../actions/generic.js'
import { IRReceiveOff, IRReceiveOn, IRReceiveToggle, SystemActionId, TallyValue } from '../actions/system.js'
import { type CameraModel, has1080pFeatures } from '../camera/model.js'
import { Black, Green, Red, White } from '../utils/colors.js'
import { act, button, steppedButton } from './builders.js'

function tallyPreset(value: number, label: string, bgcolor: number): CompanionButtonPresetDefinition {
	return {
		type: 'button',
		category: 'Tally',
		name: `Tally ${label}`,
		style: {
			text: `TALLY\\n${label.toUpperCase()}`,
			size: '14',
			color: White,
			bgcolor,
		},
		steps: [
			{
				down: [{ actionId: SystemActionId.Tally, options: { [ValueOptionId]: value } }],
				up: [],
			},
		],
		feedbacks: [],
	}
}

/** Tally buttons: only the Vue (1080p) manual documents the tally light. */
function tallyPresets(): CompanionPresetDefinitions {
	return {
		tally_red_preset: tallyPreset(TallyValue.Red, 'Red', Red),
		tally_green_preset: tallyPreset(TallyValue.Green, 'Green', Green),
		tally_off_preset: tallyPreset(TallyValue.Off, 'Off', Black),
		tally_cycle_preset: steppedButton(
			{ category: 'Tally', name: 'Tally Green → Red → Off (cycle)', text: 'TALLY\\nGRN/RED/OFF' },
			[
				{ down: [act(SystemActionId.Tally, { [ValueOptionId]: TallyValue.Green })] },
				{ down: [act(SystemActionId.Tally, { [ValueOptionId]: TallyValue.Red })] },
				{ down: [act(SystemActionId.Tally, { [ValueOptionId]: TallyValue.Off })] },
			],
		),
	}
}

export function imageSystemPresets(model: CameraModel): CompanionPresetDefinitions {
	return {
		...(has1080pFeatures(model) ? tallyPresets() : {}),
		ir_receive_on_preset: button({ category: 'IR remote', name: 'IR Remote On', text: 'IR REMOTE\\nON' }, [
			act(SystemActionId.IRReceive, { [ValueOptionId]: IRReceiveOn }),
		]),
		ir_receive_off_preset: button({ category: 'IR remote', name: 'IR Remote Off', text: 'IR REMOTE\\nOFF' }, [
			act(SystemActionId.IRReceive, { [ValueOptionId]: IRReceiveOff }),
		]),
		ir_receive_toggle_preset: button(
			{ category: 'IR remote', name: 'IR Remote On/Off (toggle)', text: 'IR REMOTE\\nON/OFF' },
			[act(SystemActionId.IRReceive, { [ValueOptionId]: IRReceiveToggle })],
		),

		backlight_toggle_preset: {
			type: 'button',
			category: 'Exposure',
			name: 'Backlight Compensation On/Off',
			style: {
				text: 'BLC\\nON/OFF',
				size: '14',
				color: White,
				bgcolor: Black,
			},
			steps: [
				{
					down: [{ actionId: ExposureActionId.Backlight, options: { [ValueOptionId]: 0x2 } }],
					up: [],
				},
				{
					down: [{ actionId: ExposureActionId.Backlight, options: { [ValueOptionId]: 0x3 } }],
					up: [],
				},
			],
			feedbacks: [],
		},
	}
}
