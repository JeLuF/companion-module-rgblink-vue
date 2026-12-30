import { type CameraModel, has1080pFeatures } from '../camera/model.js'
import { IRReceive, IRReceiveInquiry, Tally, VideoFormat, VideoFormatInquiry } from '../camera/system.js'
import type { VueInstance } from '../instance.js'
import type { ActionDefinitions } from './actionid.js'
import type { CompanionActionEvent } from '@companion-module/base'
import { repr } from '../utils/repr.js'
import { choiceAction, ValueOptionId } from './generic.js'
import { videoFormatChoices } from './model-choices.js'

export const SystemActionId = {
	VideoFormat: 'videoFormat',
	IRReceive: 'irReceive',
	Tally: 'tally',
} as const

export type SystemActionId = (typeof SystemActionId)[keyof typeof SystemActionId]

/** TALLY light values: 0 = off, 1 = red, 3 = green. */
export const TallyValue = {
	Off: 0x0,
	Red: 0x1,
	Green: 0x3,
} as const

/** IR_Receive values: 2 = on, 3 = off; `toggle` asks the camera first. */
export const IRReceiveOn = 0x2
export const IRReceiveOff = 0x3
export const IRReceiveToggle = 'toggle'

export function systemActions(instance: VueInstance, model: CameraModel): Partial<ActionDefinitions<SystemActionId>> {
	return {
		[SystemActionId.VideoFormat]: choiceAction(instance, {
			name: 'Video Format',
			label: 'Format',
			choices: videoFormatChoices(model),
			default: 0x0,
			command: VideoFormat,
			inquiry: VideoFormatInquiry,
			description: 'Changes the output resolution/frame rate. The video signal drops briefly.',
		}),
		[SystemActionId.IRReceive]: {
			name: 'IR Remote Receive',
			options: [
				{
					type: 'dropdown',
					label: 'IR remote control',
					id: ValueOptionId,
					choices: [
						{ id: IRReceiveOn, label: 'On' },
						{ id: IRReceiveOff, label: 'Off' },
						{ id: IRReceiveToggle, label: 'Toggle' },
					],
					default: IRReceiveOn,
				},
			],
			callback: async ({ options }) => {
				let value: number
				switch (options[ValueOptionId]) {
					case IRReceiveOn:
					case IRReceiveOff:
						value = options[ValueOptionId]
						break
					case IRReceiveToggle: {
						// Ask the camera for the current state, then send the other.
						const answer = await instance.sendInquiry(IRReceiveInquiry)
						if (answer === null) {
							instance.log('error', 'IR Remote Receive: state inquiry failed')
							return
						}
						value = answer.value === IRReceiveOn ? IRReceiveOff : IRReceiveOn
						break
					}
					default:
						instance.log('error', `IR Remote Receive: invalid choice ${repr(options[ValueOptionId])}`)
						return
				}
				instance.sendCommand(IRReceive, { value })
			},
			learn: async (_event: CompanionActionEvent) => {
				const answer = await instance.sendInquiry(IRReceiveInquiry)
				if (answer === null || (answer.value !== IRReceiveOn && answer.value !== IRReceiveOff)) {
					return undefined
				}
				return { [ValueOptionId]: answer.value }
			},
		},
		// Only the Vue (1080p) manual documents the tally light.
		[SystemActionId.Tally]: !has1080pFeatures(model)
			? undefined
			: choiceAction(instance, {
					name: 'Tally Light',
					label: 'Tally',
					choices: [
						[TallyValue.Off, 'Off'],
						[TallyValue.Red, 'Red'],
						[TallyValue.Green, 'Green'],
					],
					default: TallyValue.Red,
					command: Tally,
				}),
	}
}
