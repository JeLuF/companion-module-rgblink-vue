import { CameraModel } from '../camera/model.js'
import { VideoFormats, VideoFormats4K } from '../camera/system.js'
import { ColorTemperatures4K, WhiteBalanceModeValue } from '../camera/white-balance.js'

/** Dropdown choices as `[VISCA value, label]` pairs. */
export type ValueChoices = readonly (readonly [number, string])[]

/**
 * White balance modes.  The Vue (1080p) has Auto, One Push, Manual and four
 * fixed colour temperatures; the Vue 4K has 2400 K – 7100 K in 100 K steps.
 * The codes agree where both models have them, so an unknown model is offered
 * the Vue 4K's list.
 */
export function whiteBalanceModeChoices(model: CameraModel): ValueChoices {
	const modes: ValueChoices = [
		[WhiteBalanceModeValue.Auto, 'Auto'],
		[WhiteBalanceModeValue.OnePush, 'One Push'],
		[WhiteBalanceModeValue.Manual, 'Manual'],
	]
	if (model === CameraModel.Vue) {
		return [
			[WhiteBalanceModeValue.Auto, 'Auto'],
			[WhiteBalanceModeValue.K3000, '3000K'],
			[WhiteBalanceModeValue.K4000, '4000K'],
			[WhiteBalanceModeValue.K5000, '5000K'],
			[WhiteBalanceModeValue.K6500, '6500K'],
			[WhiteBalanceModeValue.OnePush, 'One Push'],
			[WhiteBalanceModeValue.Manual, 'Manual'],
		]
	}
	return [...modes, ...ColorTemperatures4K.map(([code, kelvin]) => [code, `${kelvin}K`] as const)]
}

/** Video formats.  An unknown model is offered both models' formats. */
export function videoFormatChoices(model: CameraModel): ValueChoices {
	switch (model) {
		case CameraModel.Vue:
			return VideoFormats
		case CameraModel.Vue4K:
			return VideoFormats4K
		case CameraModel.Unknown: {
			const known = new Set(VideoFormats4K.map(([code]) => code))
			return [...VideoFormats4K, ...VideoFormats.filter(([code]) => !known.has(code))]
		}
	}
}

/**
 * Gamma `p = 0 – 4`.  The two manuals disagree on what 0 and 1 mean, so an
 * unknown model shows both readings.
 */
export function gammaChoices(model: CameraModel): ValueChoices {
	const zero = { vue: 'Default', vue4k: '0.45', unknown: 'Default (Vue) / 0.45 (4K)' }[model]
	const one = { vue: '0.45', vue4k: '0.48', unknown: '0.45 (Vue) / 0.48 (4K)' }[model]
	return [
		[0, zero],
		[1, one],
		[2, '0.50'],
		[3, '0.55'],
		[4, '0.63'],
	]
}

/** `[0, 'Off'], [1, 'Level 1'], …` up to `max`, with `last` as the top label. */
function levels(max: number, last?: string): ValueChoices {
	return Array.from({ length: max + 1 }, (_, i) => {
		const label = i === 0 ? 'Off' : i === max && last !== undefined ? last : `Level ${i}`
		return [i, label] as const
	})
}

/** 2D noise reduction: Vue 0 – 7; Vue 4K 0 – 8, where 8 is Auto. */
export function noiseReduction2DChoices(model: CameraModel): ValueChoices {
	switch (model) {
		case CameraModel.Vue:
			return levels(7)
		case CameraModel.Vue4K:
			return levels(8, 'Auto')
		case CameraModel.Unknown:
			return levels(8, 'Level 8 (4K: Auto)')
	}
}

/** 3D noise reduction: 0 – 8 on both; the Vue 4K documents 8 as Auto. */
export function noiseReduction3DChoices(model: CameraModel): ValueChoices {
	switch (model) {
		case CameraModel.Vue:
			return levels(8)
		case CameraModel.Vue4K:
			return levels(8, 'Auto')
		case CameraModel.Unknown:
			return levels(8, 'Level 8 (4K: Auto)')
	}
}
