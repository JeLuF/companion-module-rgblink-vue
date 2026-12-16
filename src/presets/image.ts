import type { CompanionPresetDefinitions } from '@companion-module/base'
import { ValueOptionId } from '../actions/generic.js'
import { ImageActionId, SaturationChoices } from '../actions/image.js'
import type { VueActionId } from '../actions/actionid.js'
import { act, button, steppedButton } from './builders.js'

const Category = 'Image'

/** One button per `[value, label]`, all setting the same action. */
function valueButtons(
	key: string,
	name: string,
	text: string,
	actionId: VueActionId,
	values: readonly (readonly [number, string])[],
): CompanionPresetDefinitions {
	return Object.fromEntries(
		values.map(([value, label]) => [
			`${key}_${value}_preset`,
			button({ category: Category, name: `${name}: ${label}`, text: `${text}\\n${label.toUpperCase()}` }, [
				act(actionId, { [ValueOptionId]: value }),
			]),
		]),
	)
}

/** On, Off and On/Off (toggle) buttons for a VISCA on/off setting (2 = on, 3 = off). */
function onOffButtons(key: string, name: string, text: string, actionId: VueActionId): CompanionPresetDefinitions {
	return {
		[`${key}_on_preset`]: button({ category: Category, name: `${name} On`, text: `${text}\\nON` }, [
			act(actionId, { [ValueOptionId]: 0x2 }),
		]),
		[`${key}_off_preset`]: button({ category: Category, name: `${name} Off`, text: `${text}\\nOFF` }, [
			act(actionId, { [ValueOptionId]: 0x3 }),
		]),
		[`${key}_toggle_preset`]: steppedButton(
			{ category: Category, name: `${name} On/Off (toggle)`, text: `${text}\\nON/OFF` },
			[{ down: [act(actionId, { [ValueOptionId]: 0x2 })] }, { down: [act(actionId, { [ValueOptionId]: 0x3 })] }],
		),
	}
}

/** `[0, 'Off'], [1, 'Level 1'], …, [max, 'Level max']` */
function levels(max: number): (readonly [number, string])[] {
	return Array.from({ length: max + 1 }, (_, i) => [i, i === 0 ? 'Off' : `Level ${i}`] as const)
}

export function imagePresets(): CompanionPresetDefinitions {
	return {
		sharpness_up_preset: button({ category: Category, name: 'Sharpness Up', text: 'SHARPNESS\\nUP' }, [
			act(ImageActionId.ApertureUp),
		]),
		sharpness_down_preset: button({ category: Category, name: 'Sharpness Down', text: 'SHARPNESS\\nDOWN' }, [
			act(ImageActionId.ApertureDown),
		]),
		sharpness_reset_preset: button({ category: Category, name: 'Sharpness Reset', text: 'SHARPNESS\\nRESET' }, [
			act(ImageActionId.ApertureReset),
		]),

		...valueButtons('gamma', 'Gamma', 'GAMMA', ImageActionId.Gamma, [
			[0, 'Default'],
			[1, '0.45'],
			[2, '0.50'],
			[3, '0.55'],
			[4, '0.63'],
		]),

		// Every other saturation step: 60%, 80%, … 200%.
		...valueButtons(
			'saturation',
			'Saturation',
			'SATURATION',
			ImageActionId.Saturation,
			SaturationChoices.filter(([value]) => value % 2 === 0),
		),

		...valueButtons('nr2d', '2D Noise Reduction', '2D NR', ImageActionId.NoiseReduction2D, levels(7)),
		...valueButtons('nr3d', '3D Noise Reduction', '3D NR', ImageActionId.NoiseReduction3D, levels(8)),

		...onOffButtons('mirror', 'Mirror', 'MIRROR', ImageActionId.Mirror),
		...onOffButtons('picture_flip', 'Vertical Flip', 'V-FLIP', ImageActionId.PictureFlip),

		...valueButtons('flip', 'Video Flip', 'FLIP', ImageActionId.Flip, [
			[0, 'Off'],
			[1, 'H'],
			[2, 'V'],
			[3, 'H+V'],
		]),
	}
}
