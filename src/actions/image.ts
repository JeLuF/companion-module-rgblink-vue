import {
	Aperture,
	Brightness,
	BrightnessInquiry,
	Contrast,
	ContrastInquiry,
	Flip,
	FlipInquiry,
	Gamma,
	GammaInquiry,
	Mirror,
	MirrorInquiry,
	NoiseReduction2D,
	NoiseReduction2DInquiry,
	NoiseReduction3D,
	NoiseReduction3DInquiry,
	PictureFlip,
	PictureFlipInquiry,
	Saturation,
	SaturationInquiry,
} from '../camera/image.js'
import type { VueInstance } from '../instance.js'
import type { ActionDefinitions } from './actionid.js'
import { choiceAction, commandAction, numberAction, OnOffChoices } from './generic.js'

export const ImageActionId = {
	ApertureReset: 'apertureR',
	ApertureUp: 'apertureU',
	ApertureDown: 'apertureD',
	SetAperture: 'apertureS',
	NoiseReduction2D: 'nr2d',
	NoiseReduction3D: 'nr3d',
	Gamma: 'gamma',
	Saturation: 'saturation',
	Brightness: 'brightness',
	Contrast: 'contrast',
	Mirror: 'mirror',
	PictureFlip: 'pictureFlip',
	Flip: 'flip',
} as const

export type ImageActionId = (typeof ImageActionId)[keyof typeof ImageActionId]

function levelChoices(max: number): (readonly [number, string])[] {
	const choices: (readonly [number, string])[] = [[0, 'Off']]
	for (let i = 1; i <= max; i++) {
		choices.push([i, `${i}`])
	}
	return choices
}

/**
 * Saturation values 0x0 – 0xE.  The manual lists 60% – 200% in 10% steps (with
 * a typo listing 160% twice; 0xB is presumed to be 170%).
 */
export const SaturationChoices: readonly (readonly [number, string])[] = Array.from(
	{ length: 15 },
	(_, i) => [i, `${60 + 10 * i}%`] as const,
)

const DirectTooltip = 'Raw VISCA value (the manual gives no range). Use "Learn" to read the current value.'

export function imageActions(instance: VueInstance): ActionDefinitions<ImageActionId> {
	return {
		[ImageActionId.ApertureReset]: commandAction(instance, 'Sharpness (Aperture) Reset', Aperture.reset),
		[ImageActionId.ApertureUp]: commandAction(instance, 'Sharpness (Aperture) Up', Aperture.up),
		[ImageActionId.ApertureDown]: commandAction(instance, 'Sharpness (Aperture) Down', Aperture.down),
		[ImageActionId.SetAperture]: numberAction(instance, {
			name: 'Set Sharpness (Aperture)',
			label: 'Aperture gain',
			min: 0x00,
			max: 0xff,
			default: 0x00,
			command: Aperture.direct,
			inquiry: Aperture.inquiry,
			tooltip: DirectTooltip,
		}),
		[ImageActionId.NoiseReduction2D]: choiceAction(instance, {
			name: '2D Noise Reduction',
			label: 'Level',
			choices: levelChoices(7),
			default: 0,
			command: NoiseReduction2D,
			inquiry: NoiseReduction2DInquiry,
		}),
		[ImageActionId.NoiseReduction3D]: choiceAction(instance, {
			name: '3D Noise Reduction',
			label: 'Level',
			choices: levelChoices(8),
			default: 0,
			command: NoiseReduction3D,
			inquiry: NoiseReduction3DInquiry,
		}),
		[ImageActionId.Gamma]: choiceAction(instance, {
			name: 'Gamma',
			label: 'Gamma',
			choices: [
				[0, 'Default'],
				[1, '0.45'],
				[2, '0.50'],
				[3, '0.55'],
				[4, '0.63'],
			],
			default: 0,
			command: Gamma,
			inquiry: GammaInquiry,
		}),
		[ImageActionId.Saturation]: choiceAction(instance, {
			name: 'Saturation',
			label: 'Saturation',
			choices: SaturationChoices,
			default: 4,
			command: Saturation,
			inquiry: SaturationInquiry,
		}),
		[ImageActionId.Brightness]: numberAction(instance, {
			name: 'Set Brightness',
			label: 'Brightness',
			min: 0x00,
			max: 0xff,
			default: 0x00,
			command: Brightness,
			inquiry: BrightnessInquiry,
			tooltip: DirectTooltip,
		}),
		[ImageActionId.Contrast]: numberAction(instance, {
			name: 'Set Contrast',
			label: 'Contrast',
			min: 0x00,
			max: 0xff,
			default: 0x00,
			command: Contrast,
			inquiry: ContrastInquiry,
			tooltip: DirectTooltip,
		}),
		[ImageActionId.Mirror]: choiceAction(instance, {
			name: 'Mirror (Horizontal Flip)',
			label: 'Mirror',
			choices: OnOffChoices,
			default: 0x2,
			command: Mirror,
			inquiry: MirrorInquiry,
		}),
		[ImageActionId.PictureFlip]: choiceAction(instance, {
			name: 'Picture Flip (Vertical)',
			label: 'Vertical flip',
			choices: OnOffChoices,
			default: 0x2,
			command: PictureFlip,
			inquiry: PictureFlipInquiry,
		}),
		[ImageActionId.Flip]: choiceAction(instance, {
			name: 'Video Flip (combined)',
			label: 'Flip',
			choices: [
				[0x0, 'Off'],
				[0x1, 'Horizontal'],
				[0x2, 'Vertical'],
				[0x3, 'Horizontal + Vertical'],
			],
			default: 0x0,
			command: Flip,
			inquiry: FlipInquiry,
		}),
	}
}
