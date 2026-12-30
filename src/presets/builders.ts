import type {
	CompanionButtonPresetDefinition,
	CompanionOptionValues,
	CompanionPresetAction,
	CompanionPresetFeedback,
} from '@companion-module/base'
import type { VueActionId } from '../actions/actionid.js'
import { ValueOptionId } from '../actions/generic.js'
import type { FeedbackId } from '../feedbacks/feedbacks.js'
import { Black, ModeActiveColor, White } from '../utils/colors.js'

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
	/** A mode feedback that highlights the button. */
	feedback?: ModeFeedback
}

/** A mode feedback: highlight while the camera reports `value` (or, inverted, any other value). */
type ModeFeedback = { id: FeedbackId; value: number; isInverted?: boolean }

/** The preset feedback for a mode feedback spec. */
function modeFeedback({ id, value, isInverted }: ModeFeedback): CompanionPresetFeedback {
	return {
		feedbackId: id,
		options: { [ValueOptionId]: value },
		style: { bgcolor: ModeActiveColor, color: White },
		...(isInverted === true ? { isInverted } : {}),
	}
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
		feedbacks: spec.feedback === undefined ? [] : [modeFeedback(spec.feedback)],
	}
}
