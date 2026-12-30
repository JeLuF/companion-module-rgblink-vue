import { describe, expect, test } from 'vitest'
import { PresetImages } from '../assets/preset-images.js'
import { CameraModel } from '../camera/model.js'
import { presetImage } from './looks.js'
import { getPresets } from './presets.js'

const Models = [CameraModel.Vue, CameraModel.Vue4K, CameraModel.Unknown] as const

/** Categories whose presets keep their text-only look. */
const Unchanged = /^(Save Preset|Recall Preset)$/

const NewImages = new Set<string>(
	Object.values(PresetImages).flatMap(({ png64 }) => (typeof png64 === 'string' ? [png64] : Object.values(png64))),
)

function pngSize(base64: string): [number, number] {
	const png = Buffer.from(base64, 'base64')
	expect(png.subarray(1, 4).toString('ascii')).toBe('PNG')
	return [png.readUInt32BE(16), png.readUInt32BE(20)]
}

describe('preset images', () => {
	test('every image is a 216×174 PNG (72×58 at 3×)', () => {
		for (const png of NewImages) {
			expect(pngSize(png)).toEqual([216, 174])
		}
	})

	test('every preset with an image exists (for the unknown model)', () => {
		const presets = getPresets(CameraModel.Unknown)
		for (const id of Object.keys(PresetImages)) {
			expect(presets[id], id).toBeDefined()
		}
	})

	test('model-specific images differ by model', () => {
		const vue = presetImage('gamma_0_preset', CameraModel.Vue)
		const vue4k = presetImage('gamma_0_preset', CameraModel.Vue4K)
		expect(vue?.png64).toBeDefined()
		expect(vue?.png64).not.toBe(vue4k?.png64)
	})

	test('every preset has an image, except pan/tilt arrows, Home, OSD arrows and save/recall', () => {
		for (const model of Models) {
			for (const [id, preset] of Object.entries(getPresets(model))) {
				if (preset?.type !== 'button' || Unchanged.test(preset.category)) continue
				if (preset.category === 'Pan/Tilt' && !id.startsWith('speed_')) continue
				if (id.startsWith('osd_navigate')) continue
				expect(NewImages.has(preset.style.png64 ?? ''), `${model}: ${id}`).toBe(true)
				// The label is part of the image.
				expect(preset.style.text, `${model}: ${id}`).toBe('')
			}
		}
	})

	test('existing pan/tilt and save/recall presets are unchanged', () => {
		for (const [id, preset] of Object.entries(getPresets(CameraModel.Unknown))) {
			if (preset?.type !== 'button') continue
			const isArrowOrHome = preset.category === 'Pan/Tilt' && !id.startsWith('speed_')
			if (isArrowOrHome || Unchanged.test(preset.category)) {
				expect(NewImages.has(preset.style.png64 ?? ''), id).toBe(false)
			}
		}
	})
})
