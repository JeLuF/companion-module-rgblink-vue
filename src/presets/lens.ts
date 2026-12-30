import type { CompanionPresetDefinitions } from '@companion-module/base'
import { FocusActionId, FocusModeId } from '../actions/focus.js'
import { ZoomActionId } from '../actions/zoom.js'
import { ValueOptionId } from '../actions/generic.js'
import { FeedbackId } from '../feedbacks/feedbacks.js'
import { Black, ModeActiveColor, White } from '../utils/colors.js'
import { act, button } from './builders.js'

/** Speeds offered as variable-speed zoom presets (0 = slowest, 15 = fastest). */
const ZoomPresetSpeeds = [0, 5, 10, 15]

function variableZoomPresets(): CompanionPresetDefinitions {
	const presets: CompanionPresetDefinitions = {}
	for (const speed of ZoomPresetSpeeds) {
		presets[`zoom_in_speed_${speed}_preset`] = button(
			{ category: 'Lens', name: `Zoom In (speed ${speed})`, text: `ZOOM IN\\nSPEED ${speed}` },
			[act(ZoomActionId.StartZoomInVariable, { [ValueOptionId]: speed })],
			[act(ZoomActionId.StopZoom)],
		)
		presets[`zoom_out_speed_${speed}_preset`] = button(
			{ category: 'Lens', name: `Zoom Out (speed ${speed})`, text: `ZOOM OUT\\nSPEED ${speed}` },
			[act(ZoomActionId.StartZoomOutVariable, { [ValueOptionId]: speed })],
			[act(ZoomActionId.StopZoom)],
		)
	}
	return presets
}

export function lensPresets(): CompanionPresetDefinitions {
	return {
		zoom_in_preset: {
			type: 'button',
			category: 'Lens',
			name: 'Zoom In',
			style: {
				text: 'ZOOM\\nIN',
				size: '18',
				color: White,
				bgcolor: Black,
			},
			steps: [
				{
					down: [
						{
							actionId: ZoomActionId.StartZoomIn,
							options: {},
						},
					],
					up: [
						{
							actionId: ZoomActionId.StopZoom,
							options: {},
						},
					],
				},
			],
			feedbacks: [],
		},

		zoom_out_preset: {
			type: 'button',
			category: 'Lens',
			name: 'Zoom Out',
			style: {
				text: 'ZOOM\\nOUT',
				size: '18',
				color: White,
				bgcolor: Black,
			},
			steps: [
				{
					down: [
						{
							actionId: ZoomActionId.StartZoomOut,
							options: {},
						},
					],
					up: [
						{
							actionId: ZoomActionId.StopZoom,
							options: {},
						},
					],
				},
			],
			feedbacks: [],
		},

		focus_near_preset: {
			type: 'button',
			category: 'Lens',
			name: 'Focus Near',
			style: {
				text: 'FOCUS\\nNEAR',
				size: '18',
				color: White,
				bgcolor: Black,
			},
			steps: [
				{
					down: [
						{
							actionId: FocusActionId.StartFocusNearer,
							options: {},
						},
					],
					up: [
						{
							actionId: FocusActionId.StopFocus,
							options: {},
						},
					],
				},
			],
			feedbacks: [],
		},

		focus_far_preset: {
			type: 'button',
			category: 'Lens',
			name: 'Focus Far',
			style: {
				text: 'FOCUS\\nFAR',
				size: '18',
				color: White,
				bgcolor: Black,
			},
			steps: [
				{
					down: [
						{
							actionId: FocusActionId.StartFocusFarther,
							options: {},
						},
					],
					up: [
						{
							actionId: FocusActionId.StopFocus,
							options: {},
						},
					],
				},
			],
			feedbacks: [],
		},

		auto_focus_preset: {
			type: 'button',
			category: 'Lens',
			name: 'Auto Focus',
			style: {
				text: 'AUTO\\nFOCUS',
				size: '18',
				color: White,
				bgcolor: Black,
			},
			steps: [
				{
					down: [
						{
							actionId: FocusActionId.SelectFocusMode,
							options: {
								[FocusModeId]: 0,
							},
						},
					],
					up: [
						{
							actionId: FocusActionId.SelectFocusMode,
							options: {
								[FocusModeId]: 1,
							},
						},
					],
				},
			],
			feedbacks: [
				{
					feedbackId: FeedbackId.FocusMode,
					options: { [ValueOptionId]: 0x2 },
					style: { bgcolor: ModeActiveColor, color: White },
				},
			],
		},

		...variableZoomPresets(),
	}
}
