import type { CompanionActionEvent } from '@companion-module/base'
import type { ActionDefinitions } from './actionid.js'
import {
	FocusDirect,
	FocusFarStandard,
	FocusFarVariable,
	FocusMode,
	FocusNearStandard,
	FocusNearVariable,
	FocusPositionInquiry,
	FocusStop,
	SetFocusMode,
	ZoomFocusDirect,
} from '../camera/focus.js'
import { ZoomPositionInquiry } from '../camera/zoom.js'
import { choiceAction, numberAction } from './generic.js'
import { LensSpeedChoices } from './zoom.js'
import { FocusModeInquiry } from '../camera/focus.js'
import type { VueInstance } from '../instance.js'
import { optionConversions } from './option-conversion.js'

export const FocusActionId = {
	SelectFocusMode: 'focusM',
	StartFocusNearer: 'focusN',
	StartFocusFarther: 'focusF',
	StopFocus: 'focusS',
	StartFocusNearerVariable: 'focusNV',
	StartFocusFartherVariable: 'focusFV',
	FocusDirect: 'focusD',
	ZoomFocusDirect: 'zoomFocusD',
} as const

export type FocusActionId = (typeof FocusActionId)[keyof typeof FocusActionId]

export const FocusModeId = 'bol'

const [getFocusMode, focusModeToOption] = optionConversions<FocusMode, typeof FocusModeId>(
	FocusModeId,
	[
		['0', FocusMode.Auto],
		['1', FocusMode.Manual],
	],
	FocusMode.Auto,
	'0',
	String,
)

const ZoomPositionId = 'zoom'
const FocusPositionId = 'focus'

export function focusActions(instance: VueInstance): ActionDefinitions<FocusActionId> {
	return {
		[FocusActionId.SelectFocusMode]: {
			name: 'Focus Mode',
			options: [
				{
					type: 'dropdown',
					label: 'Auto/manual focus',
					id: FocusModeId,
					choices: [
						{ id: '0', label: 'Auto focus' },
						{ id: '1', label: 'Manual focus' },
					],
					default: '0',
				},
			],
			callback: async ({ options }) => {
				const mode = getFocusMode(options)
				instance.sendCommand(SetFocusMode, { mode })
			},
			learn: async (_event: CompanionActionEvent) => {
				const answer = await instance.sendInquiry(FocusModeInquiry)
				if (answer === null) {
					return undefined
				}
				return { [FocusModeId]: focusModeToOption(answer.mode) }
			},
		},
		[FocusActionId.StartFocusNearer]: {
			name: 'Focus Near',
			options: [],
			callback: async (_event: CompanionActionEvent) => {
				instance.sendCommand(FocusNearStandard)
			},
		},
		[FocusActionId.StartFocusFarther]: {
			name: 'Focus Far',
			options: [],
			callback: async (_event: CompanionActionEvent) => {
				instance.sendCommand(FocusFarStandard)
			},
		},
		[FocusActionId.StopFocus]: {
			name: 'Focus Stop',
			options: [],
			callback: async (_event: CompanionActionEvent) => {
				instance.sendCommand(FocusStop)
			},
		},
		[FocusActionId.StartFocusNearerVariable]: choiceAction(instance, {
			name: 'Focus Near (variable speed)',
			label: 'Speed',
			choices: LensSpeedChoices,
			default: 0x7,
			command: FocusNearVariable,
			description: 'Only effective in manual focus mode.',
		}),
		[FocusActionId.StartFocusFartherVariable]: choiceAction(instance, {
			name: 'Focus Far (variable speed)',
			label: 'Speed',
			choices: LensSpeedChoices,
			default: 0x7,
			command: FocusFarVariable,
			description: 'Only effective in manual focus mode.',
		}),
		[FocusActionId.FocusDirect]: numberAction(instance, {
			name: 'Focus to Position',
			label: 'Focus position',
			min: 0x0000,
			max: 0xffff,
			default: 0x0000,
			command: FocusDirect,
			inquiry: FocusPositionInquiry,
			tooltip: 'Raw VISCA focus position. Use "Learn" to read the current position.',
			description: 'Only effective in manual focus mode.',
		}),
		[FocusActionId.ZoomFocusDirect]: {
			name: 'Zoom and Focus to Position',
			description: 'Moves zoom and focus at once. Focus is only applied in manual focus mode.',
			options: [
				{
					type: 'number',
					label: 'Zoom position',
					id: ZoomPositionId,
					min: 0x0000,
					max: 0xffff,
					default: 0,
				},
				{
					type: 'number',
					label: 'Focus position',
					id: FocusPositionId,
					min: 0x0000,
					max: 0xffff,
					default: 0,
				},
			],
			callback: async ({ options }) => {
				const zoom = Number(options[ZoomPositionId])
				const focus = Number(options[FocusPositionId])
				for (const [what, v] of [
					['zoom', zoom],
					['focus', focus],
				] as const) {
					if (!Number.isInteger(v) || v < 0 || 0xffff < v) {
						instance.log('error', `Zoom and Focus to Position: invalid ${what} position ${v}`)
						return
					}
				}
				instance.sendCommand(ZoomFocusDirect, { zoom, focus })
			},
			learn: async (_event: CompanionActionEvent) => {
				const zoomAnswer = await instance.sendInquiry(ZoomPositionInquiry)
				const focusAnswer = await instance.sendInquiry(FocusPositionInquiry)
				if (zoomAnswer === null || focusAnswer === null) {
					return undefined
				}
				return { [ZoomPositionId]: zoomAnswer.value, [FocusPositionId]: focusAnswer.value }
			},
		},
	}
}
