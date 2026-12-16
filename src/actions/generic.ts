import type { CompanionActionDefinition, CompanionActionEvent } from '@companion-module/base'
import type { ValueCommand, ValueInquiry } from '../camera/value.js'
import type { VueInstance } from '../instance.js'
import type { Command, NoCommandParameters } from '../visca/command.js'
import { repr } from '../utils/repr.js'

/** The id of the single option of choice and number actions. */
export const ValueOptionId = 'value'

/** Choices `[VISCA value, label]` for VISCA on/off parameters (2 = on, 3 = off). */
export const OnOffChoices: readonly (readonly [number, string])[] = [
	[0x2, 'On'],
	[0x3, 'Off'],
]

/** An action that sends one parameterless command. */
export function commandAction(
	instance: VueInstance,
	name: string,
	command: Command<NoCommandParameters>,
	description?: string,
): CompanionActionDefinition {
	return {
		name,
		description,
		options: [],
		callback: async (_event: CompanionActionEvent) => {
			instance.sendCommand(command)
		},
	}
}

type ChoiceActionSpec = {
	name: string
	label: string
	/** `[VISCA value, label]` pairs. */
	choices: readonly (readonly [number, string])[]
	default: number
	command: ValueCommand
	inquiry?: ValueInquiry
	description?: string
}

/**
 * An action with one dropdown whose choice ids are the raw VISCA parameter
 * values.  If an inquiry is supplied, the action supports "Learn".
 */
export function choiceAction(instance: VueInstance, spec: ChoiceActionSpec): CompanionActionDefinition {
	const valid = new Set(spec.choices.map(([value]) => value))
	const { inquiry } = spec

	return {
		name: spec.name,
		description: spec.description,
		options: [
			{
				type: 'dropdown',
				label: spec.label,
				id: ValueOptionId,
				choices: spec.choices.map(([id, label]) => ({ id, label })),
				default: spec.default,
			},
		],
		callback: async ({ options }) => {
			const value = Number(options[ValueOptionId])
			if (!valid.has(value)) {
				instance.log('error', `${spec.name}: invalid choice ${repr(options[ValueOptionId])}`)
				return
			}
			instance.sendCommand(spec.command, { value })
		},
		learn:
			inquiry === undefined
				? undefined
				: async (_event: CompanionActionEvent) => {
						const answer = await instance.sendInquiry(inquiry)
						if (answer === null) {
							return undefined
						}
						if (!valid.has(answer.value)) {
							instance.log('warn', `${spec.name}: camera reported unknown value ${answer.value}`)
							return undefined
						}
						return { [ValueOptionId]: answer.value }
					},
	}
}

type NumberActionSpec = {
	name: string
	label: string
	min: number
	max: number
	default: number
	command: ValueCommand
	inquiry?: ValueInquiry
	tooltip?: string
	description?: string
}

/**
 * An action with one number field whose value is sent as the VISCA parameter.
 * If an inquiry is supplied, the action supports "Learn".
 */
export function numberAction(instance: VueInstance, spec: NumberActionSpec): CompanionActionDefinition {
	const { inquiry } = spec

	return {
		name: spec.name,
		description: spec.description,
		options: [
			{
				type: 'number',
				label: spec.label,
				id: ValueOptionId,
				min: spec.min,
				max: spec.max,
				default: spec.default,
				tooltip: spec.tooltip ?? `${spec.min} – ${spec.max}`,
			},
		],
		callback: async ({ options }) => {
			const value = Number(options[ValueOptionId])
			if (!Number.isInteger(value) || value < spec.min || spec.max < value) {
				instance.log(
					'error',
					`${spec.name}: value ${repr(options[ValueOptionId])} not in range ${spec.min} – ${spec.max}`,
				)
				return
			}
			instance.sendCommand(spec.command, { value })
		},
		learn:
			inquiry === undefined
				? undefined
				: async (_event: CompanionActionEvent) => {
						const answer = await instance.sendInquiry(inquiry)
						if (answer === null) {
							return undefined
						}
						return { [ValueOptionId]: answer.value }
					},
	}
}

/** Speed choices `[value, label]` from `slow` to `fast`. */
export function speedValueChoices(slow: number, fast: number): (readonly [number, string])[] {
	const choices: (readonly [number, string])[] = []
	for (let s = slow; s <= fast; s++) {
		choices.push([s, `Speed ${s}${s === slow ? ' (Slow)' : s === fast ? ' (Fast)' : ''}`])
	}
	return choices
}
