import { type CompanionActionEvent } from '@companion-module/base'
import type { ActionDefinitions } from './actionid.js'
import {
	OnScreenDisplayClose,
	OnScreenDisplayMenuState,
	OnScreenDisplayNavigate,
	OnScreenDisplayOpen,
	OSDNavigateDirection,
} from '../camera/osd.js'
import { OnScreenDisplayInquiry } from '../camera/osd.js'
import type { VueInstance } from '../instance.js'
import { optionNullConversions } from './option-conversion.js'

export const OSDActionId = {
	OSD: 'onScreenDisplay',
	OSDNavigate: 'onScreenDisplayNavigate',
} as const

export type OSDActionId = (typeof OSDActionId)[keyof typeof OSDActionId]

export const OnScreenDisplayMenuStateId = 'state'

const osdMenuStateToOption = optionNullConversions<OnScreenDisplayMenuState, typeof OnScreenDisplayMenuStateId>(
	OnScreenDisplayMenuStateId,
	[OnScreenDisplayMenuState.Open, OnScreenDisplayMenuState.Close],
	OnScreenDisplayMenuState.Open,
)[1]

export const OSDNavigateDirectionId = 'direction'

const [getOSDNavigateDirection] = optionNullConversions<OSDNavigateDirection, typeof OSDNavigateDirectionId>(
	OSDNavigateDirectionId,
	[OSDNavigateDirection.Up, OSDNavigateDirection.Down, OSDNavigateDirection.Left, OSDNavigateDirection.Right],
	OSDNavigateDirection.Down,
)

export function osdActions(instance: VueInstance): ActionDefinitions<OSDActionId> {
	return {
		[OSDActionId.OSD]: {
			name: 'OSD Open/Close',
			options: [
				{
					type: 'dropdown',
					label: 'Activate OSD menu',
					id: OnScreenDisplayMenuStateId,
					choices: [
						{ id: 'open', label: 'Open' },
						{ id: 'close', label: 'Close' },
						{ id: 'toggle', label: 'Toggle' },
					],
					default: 'toggle',
				},
			],
			callback: async ({ options }) => {
				let open: boolean
				switch (options[OnScreenDisplayMenuStateId]) {
					case 'open':
						open = true
						break
					case 'close':
						open = false
						break
					default: {
						// Toggle: ask the camera whether the menu is open.
						const answer = await instance.sendInquiry(OnScreenDisplayInquiry)
						if (answer === null) {
							instance.log('error', 'OSD menu state inquiry failed')
							return
						}
						open = answer.state !== 'open'
					}
				}

				instance.sendCommand(open ? OnScreenDisplayOpen : OnScreenDisplayClose)
			},
			learn: async (_event: CompanionActionEvent) => {
				const answer = await instance.sendInquiry(OnScreenDisplayInquiry)
				if (answer === null) {
					return undefined
				}
				return { [OnScreenDisplayMenuStateId]: osdMenuStateToOption(answer.state) }
			},
		},
		[OSDActionId.OSDNavigate]: {
			name: 'Navigate OSD Camera menu',
			description: 'Sends pan/tilt drive commands, which the camera uses for menu navigation while the menu is open.',
			options: [
				{
					type: 'dropdown',
					label: 'Direction',
					id: OSDNavigateDirectionId,
					choices: [
						{ id: 'up', label: 'Up' },
						{ id: 'right', label: 'Right' },
						{ id: 'down', label: 'Down' },
						{ id: 'left', label: 'Left' },
					],
					default: 'down',
				},
			],
			callback: async ({ options }) => {
				const direction = getOSDNavigateDirection(options)
				instance.sendCommand(OnScreenDisplayNavigate, { direction })
			},
		},
	}
}
