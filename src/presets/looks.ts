import type { CompanionPresetDefinitions } from '@companion-module/base'
import { PresetImages } from '../assets/preset-images.js'
import type { CameraModel } from '../camera/model.js'

/** The image of a preset for a camera model, if it has one. */
export function presetImage(id: string, model: CameraModel): { bgcolor: number; png64: string } | undefined {
	const image = PresetImages[id]
	if (image === undefined) {
		return undefined
	}
	return {
		bgcolor: image.bgcolor,
		png64: typeof image.png64 === 'string' ? image.png64 : image.png64[model],
	}
}

/**
 * Give presets with an image their image and background color.  The label is
 * part of the image (see scripts/build-icons.mjs), so the button text is
 * empty.  The image is transparent, so users can change the background.
 */
export function applyLooks(presets: CompanionPresetDefinitions, model: CameraModel): CompanionPresetDefinitions {
	for (const [id, preset] of Object.entries(presets)) {
		const image = presetImage(id, model)
		if (image === undefined || preset?.type !== 'button') {
			continue
		}
		preset.style = {
			...preset.style,
			text: '',
			png64: image.png64,
			pngalignment: 'center:center',
			bgcolor: image.bgcolor,
		}
	}
	return presets
}
