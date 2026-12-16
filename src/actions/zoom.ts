import {
	ZoomDirect,
	ZoomIn,
	ZoomInVariable,
	ZoomOut,
	ZoomOutVariable,
	ZoomPositionInquiry,
	ZoomStop,
} from '../camera/zoom.js'
import type { VueInstance } from '../instance.js'
import type { ActionDefinitions } from './actionid.js'
import { choiceAction, commandAction, numberAction, speedValueChoices } from './generic.js'

export const ZoomActionId = {
	StartZoomIn: 'zoomI',
	StartZoomOut: 'zoomO',
	StopZoom: 'zoomS',
	StartZoomInVariable: 'zoomIV',
	StartZoomOutVariable: 'zoomOV',
	ZoomDirect: 'zoomD',
} as const

export type ZoomActionId = (typeof ZoomActionId)[keyof typeof ZoomActionId]

/** Zoom/focus variable speeds: p = 0 (low) – F (high). */
export const LensSpeedChoices = speedValueChoices(0x0, 0xf)

export function zoomActions(instance: VueInstance): ActionDefinitions<ZoomActionId> {
	return {
		[ZoomActionId.StartZoomIn]: commandAction(instance, 'Zoom In', ZoomIn),
		[ZoomActionId.StartZoomOut]: commandAction(instance, 'Zoom Out', ZoomOut),
		[ZoomActionId.StopZoom]: commandAction(instance, 'Zoom Stop', ZoomStop),
		[ZoomActionId.StartZoomInVariable]: choiceAction(instance, {
			name: 'Zoom In (variable speed)',
			label: 'Speed',
			choices: LensSpeedChoices,
			default: 0x7,
			command: ZoomInVariable,
		}),
		[ZoomActionId.StartZoomOutVariable]: choiceAction(instance, {
			name: 'Zoom Out (variable speed)',
			label: 'Speed',
			choices: LensSpeedChoices,
			default: 0x7,
			command: ZoomOutVariable,
		}),
		[ZoomActionId.ZoomDirect]: numberAction(instance, {
			name: 'Zoom to Position',
			label: 'Zoom position',
			min: 0x0000,
			max: 0xffff,
			default: 0x0000,
			command: ZoomDirect,
			inquiry: ZoomPositionInquiry,
			tooltip: 'Raw VISCA zoom position (0 = wide). Use "Learn" to read the current position.',
		}),
	}
}
