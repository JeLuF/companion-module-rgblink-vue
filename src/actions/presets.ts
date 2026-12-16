import type {
	CompanionActionContext,
	CompanionOptionValues,
	DropdownChoice,
	SomeCompanionActionInputField,
} from '@companion-module/base'
import { isValidPreset, PresetClear, PresetMax, PresetMin, PresetRecall, PresetSave } from '../camera/presets.js'
import type { VueInstance } from '../instance.js'
import { repr } from '../utils/repr.js'
import type { ValueCommand } from '../camera/value.js'
import type { ActionDefinitions } from './actionid.js'

export const PresetActionId = {
	RecallPreset: 'recallPreset',
	SetPreset: 'setPreset',
	ClearPreset: 'clearPreset',
} as const

export type PresetActionId = (typeof PresetActionId)[keyof typeof PresetActionId]

/**
 * The id of the checkbox that selects whether the preset comes from the
 * dropdown or from the variables-supporting text field.
 */
export const PresetIsTextId = 'isText'

/** The id of the preset-number dropdown. */
export const PresetAsNumberId = 'presetAsNumber'

/** The id of the variables-supporting preset text field. */
export const PresetAsTextId = 'presetAsText'

/** Default for recall: preset 0 is commonly defined. */
const PresetRecallDefault = 0

/** Default for save/clear: a high, probably unused preset to avoid accidents. */
const PresetModifyDefault = PresetMax

const PresetChoices: DropdownChoice[] = []
for (let i = PresetMin; i <= PresetMax; i++) {
	PresetChoices.push({ id: i, label: String(i) })
}

/** If all of `s` is a decimal number, return it, else `NaN`. */
function parseCompleteDecimal(s: string): number {
	return /^\d+$/.test(s.trim()) ? parseInt(s.trim(), 10) : NaN
}

/**
 * Compute the preset selected in the action options, or an error message if
 * the selection is invalid.
 */
async function getPresetNumber(
	options: CompanionOptionValues,
	context: CompanionActionContext,
): Promise<number | string> {
	if (options[PresetIsTextId] === true) {
		const text = String(options[PresetAsTextId])
		const preset = parseCompleteDecimal(await context.parseVariablesInString(text))
		return isValidPreset(preset) ? preset : `Preset field ${repr(text)} evaluated to an invalid preset`
	}

	const preset = Number(options[PresetAsNumberId])
	return isValidPreset(preset) ? preset : `Invalid preset selected: ${repr(options[PresetAsNumberId])}`
}

function presetNumberOptions(defaultPreset: number): SomeCompanionActionInputField[] {
	return [
		{
			type: 'checkbox',
			label: 'Specify preset textually (supporting variables)',
			id: PresetIsTextId,
			default: false,
		},
		{
			type: 'dropdown',
			label: 'Preset number',
			id: PresetAsNumberId,
			choices: PresetChoices,
			minChoicesForSearch: 1,
			default: defaultPreset,
			isVisibleExpression: `!$(options:${PresetIsTextId})`,
		},
		{
			type: 'textinput',
			label: 'Preset number',
			id: PresetAsTextId,
			useVariables: true,
			tooltip: `Preset number ${PresetMin} – ${PresetMax}`,
			default: `${defaultPreset}`,
			isVisibleExpression: `!!$(options:${PresetIsTextId})`,
		},
	]
}

export function presetActions(instance: VueInstance): ActionDefinitions<PresetActionId> {
	function presetAction(name: string, command: ValueCommand, defaultPreset: number) {
		return {
			name,
			options: presetNumberOptions(defaultPreset),
			callback: async ({ options }: { options: CompanionOptionValues }, context: CompanionActionContext) => {
				const preset = await getPresetNumber(options, context)
				if (typeof preset === 'string') {
					instance.log('error', `${name}: ${preset}`)
					return
				}
				instance.sendCommand(command, { value: preset })
			},
		}
	}

	return {
		[PresetActionId.SetPreset]: presetAction('Save Preset', PresetSave, PresetModifyDefault),
		[PresetActionId.RecallPreset]: presetAction('Recall Preset', PresetRecall, PresetRecallDefault),
		[PresetActionId.ClearPreset]: presetAction('Clear Preset', PresetClear, PresetModifyDefault),
	}
}
