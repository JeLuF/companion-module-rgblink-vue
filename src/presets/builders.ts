import type {
	CompanionButtonPresetDefinition,
	CompanionOptionValues,
	CompanionPresetAction,
} from '@companion-module/base'
import type { VueActionId } from '../actions/actionid.js'
import { Black, White } from '../utils/colors.js'

/** One action of a preset button. */
export function act(actionId: VueActionId, options: CompanionOptionValues = {}): CompanionPresetAction {
	return { actionId, options }
}

type ButtonSpec = {
	category: string
	/** The name shown in the presets list. */
	name: string
	/** The button text; `\\n` starts a new line. */
	text: string
	bgcolor?: number
	size?: '7' | '14' | '18' | '24' | '30' | '44' | 'auto'
}

/** A button that runs `down` on press and, optionally, `up` on release. */
export function button(
	spec: ButtonSpec,
	down: CompanionPresetAction[],
	up: CompanionPresetAction[] = [],
): CompanionButtonPresetDefinition {
	return steppedButton(spec, [{ down, up }])
}

/** A button that runs one step per press, then starts over. */
export function steppedButton(
	spec: ButtonSpec,
	steps: { down: CompanionPresetAction[]; up?: CompanionPresetAction[] }[],
): CompanionButtonPresetDefinition {
	return {
		type: 'button',
		category: spec.category,
		name: spec.name,
		style: {
			text: spec.text,
			size: spec.size ?? '14',
			color: White,
			bgcolor: spec.bgcolor ?? Black,
		},
		steps: steps.map(({ down, up }) => ({ down, up: up ?? [] })),
		feedbacks: [],
	}
}
